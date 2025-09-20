import { toast } from 'sonner';
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  Card, Stack, Table, Button, Dialog, Alert,
  TableRow, MenuItem, MenuList, TableCell, TextField,
  TableBody, IconButton, DialogTitle, DialogContent, DialogActions, CircularProgress
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import axiosInstance from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

const TABLE_HEAD = [
  { id: 'srno', label: 'Sr No.', width: 100 },
  { id: 'name', label: 'Name' },
  { id: 'employee_code', label: 'Employee Code', width: 180 },
  { id: 'email', label: 'Email Id', width: 220 },
  { id: 'mobile_number', label: 'Mobile Number', width: 180 },
  { id: '', width: 88 },
];

const endpoints = {
  employee: {
    getAllEmployee: '/api/ems/emp-basic-profiles/',
    searchEmployee: '/api/ems/emp-basic-profiles/?search',
    paginationEmployee: (page, pageSize) => `/api/ems/emp-basic-profiles/?page=${page}&page_size=${pageSize}`,
    deleteEmployee: '/api/ems/emp-basic-profiles/:id',
  },
};

export default function EmployeeListView() {
  const [searchText, setSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const table = useTable({ defaultRowsPerPage: 20 });
  const popover = usePopover();
  const navigate = useNavigate();
  const location = useLocation();
  const isFetching = useRef(false);
  const prevSearchText = useRef('');

  // Handle success message from navigation
  useEffect(() => {
    if (location.state?.successMsg) {
      setSuccessMsg(location.state.successMsg);
      navigate(location.pathname, { replace: true, state: {} });
      setTimeout(() => setSuccessMsg(''), 2000);
    }
  }, [location, navigate]);

  // Debug pagination props
  useEffect(() => {
    console.log('TablePaginationCustom Props:', {
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      count: totalCount,
      rowsPerPageOptions: [10, 20, 50],
    });
  }, [table.page, table.rowsPerPage, totalCount]);

  // Reset page to 0 only when a new search is initiated
  useEffect(() => {
    if (searchText.trim() && !prevSearchText.current.trim()) {
      table.onChangePage(null, 0);
    }
    prevSearchText.current = searchText;
  }, [searchText, table]);

  // Fetch data with useCallback to handle different APIs
  const fetchData = useCallback(async () => {
    if (isFetching.current) {
      return;
    }
    isFetching.current = true;
    setIsLoading(true);
    try {
      let url = endpoints.employee.getAllEmployee;
      const params = {};

      if (searchText.trim()) {
        url = endpoints.employee.searchEmployee;
        params.search = searchText.trim();
      } else {
        url = endpoints.employee.paginationEmployee(table.page + 1, table.rowsPerPage);
      }

      console.log('Fetching URL:', `${url}${new URLSearchParams(params).toString()}`);
      const res = await axiosInstance.get(url, { params });
      console.log('API Response:', res.data);
      setData(res.data?.results || []);
      setTotalCount(res.data?.count || 0);
    } catch (err) {
      console.error('Fetch error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      setError('Failed to load employee data');
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [table.page, table.rowsPerPage, searchText]);

  // Trigger fetch based on searchText or pagination changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle delete operation
  const handleDelete = async (id) => {
    if (!id) {
          console.error('Error: Menu ID is undefined');
          toast.error('Menu ID is undefined');
          return;
        }
    try {
      const deleteUrl = endpoints.employee.deleteEmployee.replace(':id', id);
      await axiosInstance.delete(deleteUrl);
      setData((prevData) => prevData.filter((emp) => emp.id !== id));
      setTotalCount((prev) => prev - 1);
      toast.success('Menu deleted successfully!');
      setSuccessMsg('Employee deleted successfully!');
      setTimeout(() => {
        setSuccessMsg('');
        navigate(paths.dashboard.employee, {
          state: { successMsg: 'Employee deleted successfully!' },
      
        });
      }, 2000);
      fetchData();
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete employee');
      toast.error('Failed to delete menu');
    }
  };

  let tableContent;
  if (isLoading) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          <Stack direction="row" justifyContent="center" alignItems="center" spacing={2} sx={{ py: 3 }}>
            <CircularProgress size={24} />
            <span>Loading...</span>
          </Stack>
        </TableCell>
      </TableRow>
    );
  } else if (error) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          {error}
        </TableCell>
      </TableRow>
    );
  } else if (data.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No employees found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = data.map((row, index) => (
      <EmployeeTableRow
        key={row.id || `${row.employee_code}-${index}`}
        row={row}
        index={index + 1 + table.page * table.rowsPerPage}
        onDelete={handleDelete}
      />
    ));
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Employee List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Employee' },
          { name: 'List' },
        ]}
        action={
          <Button
            component={RouterLink}
            href={paths.dashboard.employee_new}
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
          >
            Add Employee
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      
      <Card sx={{ mt: 3, p: 2 }}>
        {!!error && (
        <Alert
          severity="error"
          onClose={() => setError('')}
          sx={{ mb: 3 }}
        >
          {error}
        </Alert>
      )}
      {!!successMsg && (
        <Alert
          severity="success"
          onClose={() => setSuccessMsg('')}
          sx={{ mb: 3 }}
        >
          {successMsg}
        </Alert>
      )}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="Search"
            variant="outlined"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by Name, Employee Code, Email or Mobile Number"
          />
          <IconButton onClick={popover.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </Stack>
        <CustomPopover
          open={popover.open}
          anchorEl={popover.anchorEl}
          onClose={popover.onClose}
          slotProps={{ arrow: { placement: 'right-top' } }}
        >
          <MenuList>
            <MenuItem>
              <Iconify icon="solar:printer-minimalistic-bold" />
              Print
            </MenuItem>
            <MenuItem>
              <Iconify icon="solar:import-bold" />
              Import
            </MenuItem>
            <MenuItem>
              <Iconify icon="solar:export-bold" />
              Export
            </MenuItem>
          </MenuList>
        </CustomPopover>
        <Scrollbar>
          <Table>
            <TableHeadCustom headLabel={TABLE_HEAD} />
            <TableBody>{tableContent}</TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={totalCount}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
          rowsPerPageOptions={[10, 20, 50]}
          sx={{ 
            '& .MuiTablePagination-selectLabel, & .MuiTablePagination-select': {
              display: 'inline-block !important',
              visibility: 'visible !important',
              opacity: 1,
            }
          }}
        />
      </Card>
    </DashboardContent>
  );
}

function EmployeeTableRow({ row, index, onDelete }) {
  const popover = usePopover();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleDeleteConfirm = () => {
    onDelete(row.id);
    setConfirmOpen(false);
  };

  return (
    <>
      <TableRow hover>
        <TableCell>{index}</TableCell>
        <TableCell>{row.name}</TableCell>
        <TableCell>{row.employee_code}</TableCell>
        <TableCell>{row.email}</TableCell>
        <TableCell>{row.mobile_number}</TableCell>
        <TableCell>
          <IconButton onClick={popover.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>
      <CustomPopover open={popover.open} anchorEl={popover.anchorEl} onClose={popover.onClose}>
        <MenuList>
          <MenuItem onClick={() => setConfirmOpen(true)}>
            <Iconify icon="solar:trash-bin-trash-bold" />
            Delete
          </MenuItem>
          <MenuItem component="a" href={paths.dashboard.employee_edit(row.id)}>
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
          <MenuItem component="a" href={paths.dashboard.employee_details(row.id)}>
            <Iconify icon="solar:pen-bold" />
            View
          </MenuItem>
        </MenuList>
      </CustomPopover>
      {confirmOpen && (
        <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
          <DialogTitle>Delete</DialogTitle>
          <DialogContent>Are you sure you want to delete this employee?</DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button variant="contained" color="error" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}