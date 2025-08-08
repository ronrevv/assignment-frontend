import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, CircularProgress, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import EditableDataTable, { Column, DataRow } from './components/EditableDataTable/EditableDataTable';
import { generateLargeDataset } from './utils/mockData';
import './App.css';

// Create a theme instance
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const [data, setData] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Define columns for the table
  const columns: Column[] = [
    { id: 'id', label: 'ID', numeric: true, width: 70 },
    { id: 'name', label: 'Name', numeric: false, minWidth: 170 },
    { id: 'email', label: 'Email', numeric: false, minWidth: 200 },
    { id: 'department', label: 'Department', numeric: false, minWidth: 150 },
    { id: 'salary', label: 'Salary ($)', numeric: true, minWidth: 120 },
    { id: 'hireDate', label: 'Hire Date', numeric: false, minWidth: 120 },
    { id: 'status', label: 'Status', numeric: false, minWidth: 100 },
    { id: 'employeeId', label: 'Employee ID', numeric: false, minWidth: 130 },
    { id: 'performance', label: 'Performance', numeric: true, minWidth: 120 },
  ];

  // Load data on component mount
  useEffect(() => {
    // Simulate API call with setTimeout
    const loadData = async () => {
      setLoading(true);
      try {
        // Generate 10,000 rows of mock data
        setTimeout(() => {
          const mockData = generateLargeDataset(10000);
          setData(mockData);
          setLoading(false);
        }, 1000); // Simulate network delay
      } catch (error) {
        console.error('Error loading data:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Handle saving a row
  const handleSaveRow = (updatedRow: DataRow) => {
    // In a real application, you would make an API call here
    console.log('Saving row:', updatedRow);
    
    // Update the data state with the edited row
    setData(prevData => 
      prevData.map(row => 
        row.id === updatedRow.id ? updatedRow : row
      )
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl">
        <Box sx={{ my: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Advanced Editable Data Table
          </Typography>
          <Typography variant="subtitle1" gutterBottom align="center">
            A data-intensive editable table component with sorting, filtering, and pagination
          </Typography>
          
          {loading ? (
            <Box display="flex" justifyContent="center" my={4}>
              <CircularProgress />
            </Box>
          ) : (
            <EditableDataTable 
              columns={columns} 
              data={data} 
              onSaveRow={handleSaveRow}
              virtualScroll={true}
              rowHeight={53}
              pageSize={25}
            />
          )}
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
