import { toast } from 'sonner';
import { useLocation, useNavigate } from 'react-router-dom';
import { useRef,useState,  useEffect, useCallback } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Alert from "@mui/material/Alert";
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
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
import { usePopover,CustomPopover } from 'src/components/custom-popover';
import {
  useTable,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

const TABLE_HEAD = [
  { id: 'sr_no', label: 'Sr. No.', width: 50 },
  { id: 'portal_name', label: 'Portal Name', width: 180 },
  { id: 'role_name', label: 'Role Name', width: 220 },
  { id: 'role_code', label: 'Role Code', width: 100 },
  { id: '', width: 88 },
];

export function RoleListView() {
  const table = useTable({ defaultRowsPerPage: 5 });
  const router = useRouter();
  const confirm = useBoolean();
  const [roleData, setRoleData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const filters = useSetState({ portal_name: '' });
  const isFetching = useRef(false); // Track ongoing fetch to prevent duplicates

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.successMsg) {
      setSuccessMsg(location.state.successMsg);

      // Clear state after use
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);
  const fetchData = useCallback(async () => {
    if (isFetching.current) {
      // console.log('Fetch skipped: Previous fetch still in progress');
      return;
    }
    isFetching.current = true;
    setIsLoading(true);
    try {
      const params = {};
      if (!filters.state.portal_name?.trim()) {
        params.page = table.page + 1;
        params.page_size = table.rowsPerPage;
      }
      if (filters.state.portal_name?.trim()) {
        params.search = filters.state.portal_name.trim();
      }
      console.log('Fetching URL:', `${endpoints.role.GetAllRole}?${new URLSearchParams(params).toString()}`);
      const res = await axiosInstance.get(endpoints.role.GetAllRole, { params });
      console.log('API Response:', res.data);
      setRoleData(res.data?.results || []);
      setTotalCount(res.data?.count || 0);
    } catch (err) {
      console.error('Fetch error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      setError('Failed to load role data');
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [table.page, table.rowsPerPage, filters.state.portal_name]);

  useEffect(() => {
    // console.log('useEffect triggered with dependencies:', { page: table.page, rowsPerPage: table.rowsPerPage, portal_name: filters.state.portal_name });
    fetchData();
  }, [fetchData, table.page, table.rowsPerPage, filters.state.portal_name]);

  useEffect(() => {
    // if (filters.state.portal_name?.trim()) {
    //   console.log('Search query changed, resetting page to 0');
    //   table.onChangePage(null, 0);
    // }
  }, [filters.state.portal_name, table]);

  const handleDelete = useCallback(
    async (id) => {
      if (!id) {
        console.error('Error: Role ID is undefined');
        toast.error('Role ID is undefined');
        return;
      }
      try {
        const deleteUrl = endpoints.role.DeleteRole.replace(':id', id);
        await axiosInstance.delete(deleteUrl);
        setRoleData((prevData) => prevData.filter((role) => role.id !== id));
        setTotalCount((prev) => prev - 1);
        toast.success('Role deleted successfully!');

        fetchData();
      } catch (err) {
        console.error('Error deleting role:', err.response ? err.response.data : err);
        toast.error('Failed to delete role');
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
  } else if (roleData.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No role found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = roleData.map((row, index) => (
      <RoleTableRow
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
        heading="Role List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Role', href: paths.dashboard.role },
          { name: 'List' },
        ]}
        action={
          <Button
            component={RouterLink}
            variant="contained"
            href={paths.dashboard.role_new}
            startIcon={<Iconify icon="mingcute:add-line" />}
          >
            Add Role
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      {/* {!!errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>} */}
      {/* {!!successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>} */}
      {!!errorMsg && (
        <Alert
          severity="error"
          onClose={() => setErrorMsg('')}
          sx={{ mb: 3 }}
        >
          {errorMsg}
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
        <RoleTableToolbar filters={filters} />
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

export function RoleTableToolbar({ filters }) {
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
          value={filters.state.portal_name}
          onChange={(e) => filters.setState({ portal_name: e.target.value })}
          placeholder="Search by Role name..."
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

export function RoleTableRow({ row, index, handleDelete }) {
  const popover = usePopover();
  const confirm = useBoolean();

  return (
    <>
      <TableRow hover>
        <TableCell>{index}</TableCell>
        <TableCell>{row.portal_name}</TableCell>
        <TableCell>{row.role_name}</TableCell>
        <TableCell>{row.role_code}</TableCell>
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
          <MenuItem component={RouterLink} to={paths.dashboard.role_edit(row.id)}>
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
          <MenuItem component={RouterLink} to={paths.dashboard.role_details(row.id)}>
            <Iconify icon="solar:pen-bold" />
            View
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