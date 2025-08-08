# Advanced Editable Data Table

This project implements a data-intensive editable table component in React that supports editing numeric and text values, sorting, filtering, pagination, and efficiently handles large datasets (10,000+ rows).

## Features

### 1. Editable Table
- Inline editing for text and numeric fields
- Save, cancel, and undo actions per row
- Visual feedback during editing

### 2. Large Dataset Handling
- Efficiently handles 10,000+ rows
- Virtual scrolling implementation using react-window
- Pagination as a fallback option

### 3. Sorting and Filtering
- Multi-column sorting (asc/desc toggle)
- Text and numeric filtering
- Clear filters button

### 4. UI/UX
- Clean, accessible UI using Material UI components
- Responsive design
- Loading indicators

### 5. Bonus Features
- Export table to CSV
- Tracks unsaved changes and prompts before leaving
- Context-based state management for table data

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd assignment-frontend
```

2. Install dependencies
```bash
npm install
# or
yarn install
```

3. Start the development server
```bash
npm start
# or
yarn start
```

4. Open your browser and navigate to http://localhost:3000

## Implementation Approach

### Component Structure
- **EditableDataTable**: The main component that handles the table functionality
- **App**: The root component that sets up the application and provides data to the table

### Performance Optimizations
- **Virtual Scrolling**: Used react-window for efficient rendering of large datasets
- **Memoization**: Used React's useMemo and useCallback to prevent unnecessary re-renders
- **Pagination**: Implemented as a fallback for browsers that might struggle with virtual scrolling

### State Management
- Used React's useState and useEffect hooks for local state management
- Implemented a row-based state tracking system for editing operations
- Used context for managing global application state

### Data Handling
- Implemented sorting and filtering logic that works efficiently with large datasets
- Created a mock data generator to simulate a large dataset
- Added CSV export functionality using PapaParse

## Known Limitations

- The virtual scrolling implementation may have some visual glitches in certain browsers
- Very large datasets (>50,000 rows) might cause performance issues on lower-end devices
- The current implementation doesn't support complex cell types like dropdowns or date pickers
- Mobile experience could be improved for better touch interactions

## Future Improvements

- Add more advanced filtering options (date ranges, multi-select)
- Implement row selection and bulk operations
- Add column resizing and reordering
- Improve accessibility features
- Add unit and integration tests

## Technologies Used

- React with TypeScript
- Material UI for components
- react-window for virtual scrolling
- PapaParse for CSV export
