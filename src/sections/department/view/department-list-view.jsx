import { toast } from 'sonner';
import { useRef,  useState , useEffect,useCallback} from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import {
  useTable,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

const TABLE_HEAD = [
  { id: 'sr_no', label: 'Sr. No.', width: 50 },
  { id: 'department_name', label: 'Department Name', width: 180 },
  { id: 'department_email', label: 'Department Email', width: 220 },
  { id: 'hide_from_client', label: 'Hide From Client', width: 100 },
  { id: '', width: 88 },
];

export function DepartmentListView() {
  const table = useTable({ defaultRowsPerPage: 5 });
  const router = useRouter();
  const confirm = useBoolean();
  const [departmentData, setDepartmentData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const filters = useSetState({ department_name: '' });
  const isFetching = useRef(false); // Track ongoing fetch to prevent duplicates

  const fetchData = useCallback(async () => {
    if (isFetching.current) {
      // console.log('Fetch skipped: Previous fetch still in progress');
      return;
    }
    isFetching.current = true;
    setIsLoading(true);
    try {
      const params = {};
      if (!filters.state.department_name?.trim()) {
        params.page = table.page + 1;
        params.page_size = table.rowsPerPage;
      }
      if (filters.state.department_name?.trim()) {
        params.search = filters.state.department_name.trim();
      }
      console.log('Fetching URL:', `${endpoints.department.GetAllDepartment}?${new URLSearchParams(params).toString()}`);
      const res = await axiosInstance.get(endpoints.department.GetAllDepartment, { params });
      console.log('API Response:', res.data);
      setDepartmentData(res.data?.results || []);
      setTotalCount(res.data?.count || 0);
    } catch (err) {
      console.error('Fetch error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      setError('Failed to load department data');
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [table.page, table.rowsPerPage, filters.state.department_name]);

  useEffect(() => {
    // console.log('useEffect triggered with dependencies:', { page: table.page, rowsPerPage: table.rowsPerPage, department_name: filters.state.department_name });
    fetchData();
  }, [fetchData, table.page, table.rowsPerPage, filters.state.department_name]);

  useEffect(() => {
    if (filters.state.department_name?.trim()) {
      console.log('Search query changed, resetting page to 0');
      table.onChangePage(null, 0);
    }
  }, [filters.state.department_name, table]);

  const handleDelete = useCallback(
    async (id) => {
      if (!id) {
        console.error('Error: Department ID is undefined');
        toast.error('Department ID is undefined');
        return;
      }
      try {
        const deleteUrl = endpoints.department.DeleteDepartment.replace(':id', id);
        await axiosInstance.delete(deleteUrl);
        setDepartmentData((prevData) => prevData.filter((department) => department.id !== id));
        setTotalCount((prev) => prev - 1);
        toast.success('Department deleted successfully!');
        fetchData();
      } catch (err) {
        console.error('Error deleting department:', err.response ? err.response.data : err);
        toast.error('Failed to delete department');
      } finally {
        confirm.onFalse();
      }
    },
    [fetchData, confirm]
  );

  let tableContent;
  if (isLoading) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          <Stack direction="row" justifyContent="center" alignItems="center" spacing={2} sx={{ py: 3 }}>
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
  } else if (departmentData.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No departments found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = departmentData.map((row, index) => (
      <DepartmentTableRow
        key={row.id}
        index={index + 1 + table.page * table.rowsPerPage}
        row={row}
        handleDelete={handleDelete}
      />
    ));
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Department List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Department', href: paths.dashboard.department },
          { name: 'List' },
        ]}
        action={
          <Button
            component={RouterLink}
            variant="contained"
            href={paths.dashboard.department_new}
            startIcon={<Iconify icon="mingcute:add-line" />}
          >
            Add Department
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      <Card>
        <DepartmentTableToolbar filters={filters} />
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

export function DepartmentTableToolbar({ filters }) {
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
          value={filters.state.department_name}
          onChange={(e) => filters.setState({ department_name: e.target.value })}
          placeholder="Search by department name..."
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
    </Stack>
  );
}

export function DepartmentTableRow({ row, index, handleDelete }) {
  const popover = usePopover();
  const confirm = useBoolean();

  return (
    <>
      <TableRow hover>
        <TableCell>{index}</TableCell>
        <TableCell>{row.department_name}</TableCell>
        <TableCell>{row.department_email}</TableCell>
        <TableCell>{row.hide_from_client ? 'Yes' : 'No'}</TableCell>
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
          <MenuItem component={RouterLink} to={paths.dashboard.department_edit(row.id)}>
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