import { toast } from 'sonner';
import { useRef, useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';

import axios, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

const TABLE_HEAD = [
  { id: 'id', label: 'Sr No.', width: 100 },
  { id: 'department_name', label: 'Department Name' },
  { id: 'parent_designation_id', label: 'Parent Designation Name', width: 180 },
  { id: 'designation_name', label: 'Designation Name', width: 220 },
  { id: 'designation_code', label: 'Designation Code', width: 180 },
  { id: 'designation_priority', label: 'Designation Priority', width: 100 },
  { id: '', width: 88 },
];

export function DesignationListView() {
  const table = useTable({ defaultRowsPerPage: 5 });
  const router = useRouter();
  const confirm = useBoolean();
  const navigate = useNavigate();
  const location = useLocation();
  const [DesignationData, setDesignationData] = useState([]);
  const [designationMap, setDesignationMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const popover = usePopover();
  const filters = useSetState({ searchText: '' });
  const isFetching = useRef(false);

  // Handle success message from navigation
  useEffect(() => {
    if (location.state?.successMsg) {
      setSuccessMsg(location.state.successMsg);
      navigate(location.pathname, { replace: true, state: {} });
      setTimeout(() => setSuccessMsg(''), 2000);
    }
  }, [location, navigate]);

  const fetchData = useCallback(async () => {
    if (isFetching.current) {
      return;
    }
    isFetching.current = true;
    setIsLoading(true);
    try {
      const params = {};
      if (!filters.state.searchText?.trim()) {
        params.page = table.page + 1;
        params.page_size = table.rowsPerPage;
      }
      if (filters.state.searchText?.trim()) {
        params.search = filters.state.searchText.trim();
      }
      console.log('Fetching URL:', `${endpoints.designation.GetAllDesignation}?${new URLSearchParams(params).toString()}`);
      const response = await axios.get(endpoints.designation.GetAllDesignation, { params });
      console.log("Response Data:", response.data.results);
      const data = response.data.results;
      console.log("Fetched Data:", data);
      setDesignationData(data);
      setTotalCount(response.data.count || 0);

      const map = {};
      data.forEach((designation) => {
        map[designation.id] = designation.designation_name;
      });
      setDesignationMap(map);
    } catch (err) {
      console.error("Error fetching designation data:", err);
      setError('Failed to load designation data');
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [table.page, table.rowsPerPage, filters.state.searchText]);

  useEffect(() => {
    const shouldFetch = !filters.state.searchText?.trim() || filters.state.searchText?.trim();
    if (shouldFetch) {
      fetchData();
    }
  }, [fetchData, filters.state.searchText]);

  useEffect(() => {
    if (filters.state.searchText?.trim()) {
      table.onChangePage(null, 0);
    }
  }, [filters.state.searchText, table]);

  const handleDelete = async (id) => {
    if (!id) {
      console.error("Error: Designation ID is undefined");
      toast.error('Designation ID is undefined');
      return;
    }
    try {
      const deleteUrl = `${endpoints.designation.DeleteDesignation.replace(':id', id)}`;
      await axios.delete(deleteUrl);
      setDesignationData((prevData) => prevData.filter((designation) => designation.id !== id));
      setTotalCount((prev) => prev - 1);
      toast.success('Designation deleted successfully!');
      setSuccessMsg("Designation deleted successfully!");
      setTimeout(() => {
        setSuccessMsg("");
        navigate(paths.dashboard.designation, {
          state: { successMsg: "Designation deleted successfully!" },
        });
      }, 2000);
      fetchData();
    } catch (err) {
      console.error("Error deleting designation:", err.response ? err.response.data : err);
      toast.error('Failed to delete designation');
    } finally {
      confirm.onFalse();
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
  } else if (DesignationData.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No designations found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = DesignationData.map((row, index) => (
      <DesignationTableRow
        key={row.id}
        index={index + 1 + table.page * table.rowsPerPage}
        row={row}
        designationMap={designationMap}
        handleDelete={handleDelete}
      />
    ));
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Designation List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Designation', href: paths.dashboard.designation },
          { name: 'List' },
        ]}
        action={
          <Button component={RouterLink} variant="contained" href={paths.dashboard.designation_new} startIcon={<Iconify icon="mingcute:add-line" />}>
            Add Designation
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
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
      <Card>
        <DesignationTableToolbar filters={filters} />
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
        />
      </Card>
    </DashboardContent>
  );
}

export function DesignationTableToolbar({ filters }) {
  const popover = usePopover();

  return (
    <Stack
      spacing={2}
      alignItems={{ xs: 'flex-end', md: 'center' }}
      direction={{ xs: 'column', md: 'row' }}
      sx={{ p: 2.5, pr: { xs: 2.5, md: 1 } }}
    >
      <Stack direction="row" alignItems="center" spacing={2} flexGrow={1} sx={{ width: 1 }}>
        <TextField
          fullWidth
          value={filters.state.searchText}
          onChange={(e) => filters.setState({ searchText: e.target.value })}
          placeholder="Search by Name, Code, or Priority..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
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
          <MenuItem
            onClick={() => {
              popover.onClose();
            }}
          >
            <Iconify icon="solar:printer-minimalistic-bold" />
            Print
          </MenuItem>
          <MenuItem
            onClick={() => {
              popover.onClose();
            }}
          >
            <Iconify icon="solar:import-bold" />
            Import
          </MenuItem>
          <MenuItem
            onClick={() => {
              popover.onClose();
            }}
          >
            <Iconify icon="solar:export-bold" />
            Export
          </MenuItem>
        </MenuList>
      </CustomPopover>
    </Stack>
  );
}

export function DesignationTableRow({ row, index, designationMap, handleDelete }) {
  const popover = usePopover();
  const confirm = useBoolean();

  return (
    <>
      <TableRow hover>
        <TableCell>{index}</TableCell>
        <TableCell>{row.department_name}</TableCell>
        <TableCell>{designationMap[row.parent_designation_id] || "Parent Designation"}</TableCell>
        <TableCell>{row.designation_name}</TableCell>
        <TableCell>{row.designation_code}</TableCell>
        <TableCell>
          {row.designation_priority === 1
            ? "High"
            : row.designation_priority === 2
            ? "Medium"
            : row.designation_priority === 3
            ? "Low"
            : row.designation_priority}
        </TableCell>
        <TableCell>
          <IconButton onClick={popover.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      <CustomPopover open={popover.open} anchorEl={popover.anchorEl} onClose={popover.onClose}>
        <MenuList>
          <MenuItem onClick={() => confirm.onTrue()}>
            <Iconify icon="solar:trash-bin-trash-bold" />
            Delete
          </MenuItem>
          <MenuItem component={RouterLink} to={paths.dashboard.designation_edit(row.id)}>
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
        </MenuList>
      </CustomPopover>

      <ConfirmDialog
        open={confirm.value}
        onClose={confirm.onFalse}
        title="Delete"
        content="Are you sure you want to delete this item?"
        action={
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              handleDelete(row.id);
              confirm.onFalse();
            }}
          >
            Delete
          </Button>
        }
      />
    </>
  );
}