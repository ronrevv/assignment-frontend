import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Box, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  TablePagination, 
  TableSortLabel,
  TextField, 
  IconButton, 
  Button,
  Typography,
  Toolbar,
  InputAdornment,
  Tooltip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material';
import { 
  Save as SaveIcon, 
  Cancel as CancelIcon, 
  Undo as UndoIcon, 
  FilterList as FilterListIcon,
  Clear as ClearIcon,
  Search as SearchIcon,
  GetApp as DownloadIcon
} from '@mui/icons-material';
import { FixedSizeList as List } from 'react-window';
import Papa from 'papaparse';

// Define types for our data
export interface DataRow {
  id: string | number;
  [key: string]: any;
}

export interface Column {
  id: string;
  label: string;
  numeric: boolean;
  width?: number;
  minWidth?: number;
}

interface EditableDataTableProps {
  columns: Column[];
  data: DataRow[];
  onSaveRow?: (row: DataRow) => void;
  virtualScroll?: boolean;
  rowHeight?: number;
  pageSize?: number;
}

type Order = 'asc' | 'desc';

interface RowState {
  isEditing: boolean;
  originalData: DataRow | null;
  currentData: DataRow | null;
}

export const EditableDataTable: React.FC<EditableDataTableProps> = ({
  columns,
  data,
  onSaveRow,
  virtualScroll = true,
  rowHeight = 53,
  pageSize = 10
}) => {
  // State for sorting
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<string>('');
  
  // State for pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(pageSize);
  
  // State for filtering
  const [filters, setFilters] = useState<{[key: string]: string}>({});
  const [showFilters, setShowFilters] = useState(false);
  
  // State for row editing
  const [rowStates, setRowStates] = useState<{[key: string]: RowState}>({});
  
  // State for unsaved changes warning
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);

  // Check for unsaved changes
  useEffect(() => {
    const hasChanges = Object.values(rowStates).some(state => 
      state.isEditing && state.originalData !== state.currentData
    );
    
    // Add beforeunload event listener
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [rowStates]);

  // Handle sorting
  const handleRequestSort = (property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Handle pagination
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Handle filtering
  const handleFilterChange = (columnId: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [columnId]: value
    }));
    setPage(0); // Reset to first page when filtering
  };

  const clearFilters = () => {
    setFilters({});
  };

  // Handle row editing
  const startEditing = (row: DataRow) => {
    setRowStates(prev => ({
      ...prev,
      [row.id]: {
        isEditing: true,
        originalData: { ...row },
        currentData: { ...row }
      }
    }));
  };

  const cancelEditing = (rowId: string | number) => {
    setRowStates(prev => {
      const newStates = { ...prev };
      delete newStates[rowId];
      return newStates;
    });
  };

  const undoChanges = (rowId: string | number) => {
    setRowStates(prev => {
      if (!prev[rowId]) return prev;
      
      const originalData = prev[rowId].originalData as DataRow;
      if (!originalData) return prev;
      
      const updatedState = {
        ...prev,
        [rowId]: {
          ...prev[rowId],
          currentData: { ...originalData }
        }
      };
      
      return updatedState;
    });
  };

  const handleCellChange = (rowId: string | number, columnId: string, value: any) => {
    setRowStates(prev => {
      if (!prev[rowId]) return prev;
      
      const updatedState = {
        ...prev,
        [rowId]: {
          ...prev[rowId],
          currentData: {
            ...(prev[rowId].currentData as DataRow),
            [columnId]: value
          }
        }
      };
      
      return updatedState;
    });
  };

  const saveRow = (rowId: string | number) => {
    const rowState = rowStates[rowId];
    if (rowState && rowState.currentData && onSaveRow) {
      onSaveRow(rowState.currentData);
    }
    
    cancelEditing(rowId);
  };

  // Apply sorting and filtering
  const sortAndFilterData = useCallback(() => {
    let filteredData = [...data];
    
    // Apply filters
    if (Object.keys(filters).length > 0) {
      filteredData = filteredData.filter(row => {
        return Object.entries(filters).every(([columnId, filterValue]) => {
          if (!filterValue) return true;
          
          const cellValue = String(row[columnId]).toLowerCase();
          return cellValue.includes(filterValue.toLowerCase());
        });
      });
    }
    
    // Apply sorting
    if (orderBy) {
      filteredData.sort((a, b) => {
        const aValue = a[orderBy];
        const bValue = b[orderBy];
        
        // Handle numeric values
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return order === 'asc' ? aValue - bValue : bValue - aValue;
        }
        
        // Handle string values
        const aString = String(aValue).toLowerCase();
        const bString = String(bValue).toLowerCase();
        
        return order === 'asc'
          ? aString.localeCompare(bString)
          : bString.localeCompare(aString);
      });
    }
    
    return filteredData;
  }, [data, filters, order, orderBy]);

  const processedData = useMemo(() => sortAndFilterData(), [sortAndFilterData]);
  
  // Calculate pagination
  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return processedData.slice(startIndex, startIndex + rowsPerPage);
  }, [processedData, page, rowsPerPage]);

  // Export to CSV
  const exportToCSV = () => {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'table_data.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render table header
  const renderTableHeader = () => (
    <TableHead>
      <TableRow>
        {columns.map((column) => (
          <TableCell
            key={column.id}
            align={column.numeric ? 'right' : 'left'}
            style={{ 
              minWidth: column.minWidth || 100, 
              width: column.width || 'auto',
              boxSizing: 'border-box',
              verticalAlign: 'middle',
              padding: '12px 16px'
            }}
          >
            <TableSortLabel
              active={orderBy === column.id}
              direction={orderBy === column.id ? order : 'asc'}
              onClick={() => handleRequestSort(column.id)}
            >
              {column.label}
            </TableSortLabel>
          </TableCell>
        ))}
        <TableCell style={{ width: 150, minWidth: 150, textAlign: 'center', padding: '12px 16px', verticalAlign: 'middle' }}>Actions</TableCell>
      </TableRow>
      {showFilters && (
        <TableRow>
          {columns.map((column) => (
            <TableCell 
              key={`filter-${column.id}`}
              style={{ 
                minWidth: column.minWidth || 100, 
                width: column.width || 'auto',
                boxSizing: 'border-box',
                padding: '8px 16px'
              }}
            >
              <TextField
                size="small"
                placeholder={`Filter ${column.label}`}
                value={filters[column.id] || ''}
                onChange={(e) => handleFilterChange(column.id, e.target.value)}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: filters[column.id] ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => handleFilterChange(column.id, '')}
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null
                }}
              />
            </TableCell>
          ))}
          <TableCell style={{ width: 150, minWidth: 150 }} />
        </TableRow>
      )}
    </TableHead>
  );

  // Render a single row
  const renderRow = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const row = paginatedData[index];
    if (!row) return null;
    
    const rowState = rowStates[row.id] || { isEditing: false, originalData: null, currentData: null };
    const { isEditing, currentData } = rowState;
    const displayData = isEditing && currentData ? currentData : row;
    
    // Combine styles for virtualized row
    const rowStyle = virtualScroll ? {
      ...style,
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      boxSizing: 'border-box' as 'border-box',
      height: `${rowHeight}px`
    } : { width: '100%' };
    
    return (
      <TableRow hover tabIndex={-1} key={row.id} style={rowStyle}>
        {columns.map((column) => {
          const value = displayData[column.id];
          const cellWidth = column.width || (column.minWidth ? `${column.minWidth}px` : 'auto');
          
          return (
            <TableCell 
              key={column.id} 
              align={column.numeric ? 'right' : 'left'}
              style={{ 
                minWidth: column.minWidth || 100, 
                width: cellWidth,
                boxSizing: 'border-box',
                verticalAlign: 'middle',
                padding: '12px 16px',
                flex: column.width ? 'none' : '1 0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: column.numeric ? 'flex-end' : 'flex-start'
              }}
            >
              {isEditing ? (
                <TextField
                  fullWidth
                  size="small"
                  value={value}
                  type={column.numeric ? 'number' : 'text'}
                  sx={{ margin: 0 }}
                  onChange={(e) => handleCellChange(
                    row.id, 
                    column.id, 
                    column.numeric ? Number(e.target.value) : e.target.value
                  )}
                />
              ) : (
                <div style={{ width: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {value}
                </div>
              )}
            </TableCell>
          );
        })}
        <TableCell 
          style={{ 
            textAlign: 'center', 
            width: 150, 
            minWidth: 150,
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: '8px', height: '100%', alignItems: 'center', width: '100%' }}>
            {isEditing ? (
              <>
                <Tooltip title="Save">
                  <IconButton size="small" onClick={() => saveRow(row.id)}>
                    <SaveIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Cancel">
                  <IconButton size="small" onClick={() => cancelEditing(row.id)}>
                    <CancelIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Undo Changes">
                  <IconButton size="small" onClick={() => undoChanges(row.id)}>
                    <UndoIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Tooltip title="Edit">
                <IconButton size="small" onClick={() => startEditing(row)}>
                  <SaveIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </TableCell>
      </TableRow>
    );
  };

  // Render standard table body (no virtualization)
  const renderStandardTableBody = () => (
    <TableBody>
      {paginatedData.map((row, index) => renderRow({ 
        index, 
        style: { height: `${rowHeight}px`, width: '100%' } 
      }))}      
    </TableBody>
  );

  // Render virtualized table body
  const renderVirtualizedTableBody = () => {
    return (
      <TableBody>
        <List
          height={rowHeight * Math.min(rowsPerPage, paginatedData.length)}
          itemCount={paginatedData.length}
          itemSize={rowHeight}
          width="100%"
          style={{ overflow: 'visible', width: '100%' }}
          className="react-window-list"
          innerElementType={React.forwardRef<HTMLDivElement, { style?: React.CSSProperties; children?: React.ReactNode }>(({ style = {}, ...rest }, ref) => (
            <div 
              ref={ref} 
              style={{ 
                ...style, 
                width: '100%',
                display: 'table',
                tableLayout: 'fixed'
              }} 
              {...rest} 
            />
          ))}
        >
          {renderRow}
        </List>
      </TableBody>
    );
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%', mb: 2 }}>
        <Toolbar sx={{ pl: { sm: 2 }, pr: { xs: 1, sm: 1 } }}>
          <Typography
            sx={{ flex: '1 1 100%' }}
            variant="h6"
            id="tableTitle"
            component="div"
          >
            Editable Data Table
          </Typography>
          
          <Tooltip title="Toggle Filters">
            <IconButton onClick={() => setShowFilters(!showFilters)}>
              <FilterListIcon />
            </IconButton>
          </Tooltip>
          
          {Object.keys(filters).length > 0 && (
            <Tooltip title="Clear Filters">
              <IconButton onClick={clearFilters}>
                <ClearIcon />
              </IconButton>
            </Tooltip>
          )}
          
          <Tooltip title="Export to CSV">
            <IconButton onClick={exportToCSV}>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
        
        <TableContainer sx={{ width: '100%', overflowX: 'auto', maxWidth: '100%' }}>
          <Table stickyHeader aria-label="editable table" sx={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: 0 }}>
            {renderTableHeader()}
            {virtualScroll ? renderVirtualizedTableBody() : renderStandardTableBody()}
          </Table>
        </TableContainer>
        
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={processedData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
      
      {/* Unsaved changes dialog */}
      <Dialog
        open={showUnsavedDialog}
        onClose={() => setShowUnsavedDialog(false)}
      >
        <DialogTitle>Unsaved Changes</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved changes. Do you want to save them before leaving?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowUnsavedDialog(false)}>Cancel</Button>
          <Button onClick={() => {
            // Save all changes
            Object.entries(rowStates).forEach(([rowId, state]) => {
              if (state.isEditing && state.currentData && onSaveRow) {
                onSaveRow(state.currentData);
              }
            });
            setRowStates({});
            setShowUnsavedDialog(false);
          }} autoFocus>
            Save All
          </Button>
          <Button onClick={() => {
            setRowStates({});
            setShowUnsavedDialog(false);
          }}>
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EditableDataTable;