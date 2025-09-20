import { toast } from 'sonner';
import { useLocation, useNavigate } from 'react-router-dom';
import { useRef, useState, useEffect, useCallback } from 'react';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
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
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useDebounce } from 'src/hooks/use-debounce';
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
  { id: 'portal_name', label: 'Portal' },
  { id: 'menu_id', label: 'Parent Menu', width: 180 },
  { id: 'menu_name', label: 'Menu Name', width: 220 },
  { id: 'menu_code', label: 'Menu Code', width: 180 },
  { id: 'menu_order_no', label: 'Menu Order No', width: 100 },
  { id: '', width: 88 },
];

export function MenuListView() {
  const table = useTable({ defaultRowsPerPage: 20 });
  const router = useRouter();
  const confirm = useBoolean();
  const [menuData, setMenuData] = useState([]);
  const [menuMap, setMenuMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const filters = useSetState({ menu_name: '' });
  const navigate = useNavigate();
  const location = useLocation();
  const isFetching = useRef(false);
  const prevSearchText = useRef('');
  const [debouncedMenuNameRaw] = useDebounce(filters.state.menu_name || '', 500);
  const [debouncedMenuName, setDebouncedMenuName] = useState('');

  // Sync debouncedMenuName with debouncedMenuNameRaw and handle initial undefined
  useEffect(() => {
    const newValue = debouncedMenuNameRaw === undefined ? '' : debouncedMenuNameRaw;
    console.log('debouncedMenuNameRaw:', debouncedMenuNameRaw, '-> Setting debouncedMenuName:', newValue);
    setDebouncedMenuName(newValue);
  }, [debouncedMenuNameRaw]);

  // Debug pagination props
  useEffect(() => {
    console.log('TablePaginationCustom Props:', {
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      count: totalCount,
      rowsPerPageOptions: [10, 20, 50],
    });
  }, [table.page, table.rowsPerPage, totalCount]);

  // Debug filters and debouncedMenuName
  useEffect(() => {
    console.log('filters.state.menu_name:', filters.state.menu_name);
    console.log('debouncedMenuName:', debouncedMenuName);
  }, [filters.state.menu_name, debouncedMenuName]);

  // Handle success message from navigation
  useEffect(() => {
    if (location.state?.successMsg) {
      setSuccessMsg(location.state.successMsg);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  // Reset page to 0 only when a new search is initiated
  useEffect(() => {
    const searchTerm = debouncedMenuName || '';
    const prevTerm = prevSearchText.current || '';
    console.log('Search Term:', searchTerm, 'Prev Term:', prevTerm); // Debug search terms
    if (searchTerm.trim() && !prevTerm.trim()) {
      table.onChangePage(null, 0);
    }
    prevSearchText.current = searchTerm;
  }, [debouncedMenuName, table]);

  // Fetch data with useCallback to handle different APIs
  const fetchData = useCallback(async (searchTerm = '') => {
    if (isFetching.current) {
      return;
    }
    isFetching.current = true;
    setIsLoading(true);
    try {
      let url = endpoints.menu.getAllMenu;
      const params = {};

      if (searchTerm.trim()) {
        url = endpoints.menu.searchMenu;
        params.search = searchTerm.trim();
        console.log('Search API Call:', `${url}?search=${searchTerm.trim()}`); // Debug search API
      } else {
        url = endpoints.menu.paginationMenu(table.page + 1, table.rowsPerPage);
      }

      console.log('Fetching URL:', `${url}${new URLSearchParams(params).toString()}`);
      const res = await axiosInstance.get(url, { params });
      console.log('Full API Response:', res.data); // Log full response
      const data = res.data?.results || [];
      setMenuData(data);
      setTotalCount(res.data?.count || 0);
      const map = {};
      data.forEach((menu) => {
        map[menu.id] = menu.menu_name;
      });
      setMenuMap(map);
    } catch (err) {
      console.error('Fetch error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      setErrorMsg('Failed to load menu data');
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [table.page, table.rowsPerPage]);

  // Trigger fetch based on search or pagination changes
  useEffect(() => {
    fetchData(debouncedMenuName || '');
  }, [fetchData, debouncedMenuName]);

  const handleDelete = async (id) => {
    if (!id) {
      console.error('Error: Menu ID is undefined');
      toast.error('Menu ID is undefined');
      return;
    }
    try {
      const deleteUrl = endpoints.menu.DeleteMenu.replace(':id', id);
      await axiosInstance.delete(deleteUrl);
      setMenuData((prevData) => prevData.filter((menu) => menu.id !== id));
      setTotalCount((prev) => prev - 1);
      toast.success('Menu deleted successfully!');
      setSuccessMsg("Menu deleted successfully!");
      setTimeout(() => {
        setSuccessMsg("");
        navigate(paths.dashboard.menu, {
          state: { successMsg: "Menu deleted successfully!" },
        });
      }, 2000);
      fetchData(debouncedMenuName || '');
    } catch (err) {
      console.error('Error deleting menu:', err.response ? err.response.data : err);
      toast.error('Failed to delete menu');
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
  } else if (errorMsg) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          {errorMsg}
        </TableCell>
      </TableRow>
    );
  } else if (menuData.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No menus found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = menuData.map((row, index) => (
      <MenuTableRow
        key={row.id}
        index={index + 1 + table.page * table.rowsPerPage}
        row={row}
        menuMap={menuMap}
        handleDelete={handleDelete}
      />
    ));
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Menu List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Menu', href: paths.dashboard.menu },
          { name: 'List' },
        ]}
        action={
          <Button
            component={RouterLink}
            variant="contained"
            href={paths.dashboard.menu_new}
            startIcon={<Iconify icon="mingcute:add-line" />}
          >
            Add Menu
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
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
        <MenuTableToolbar filters={filters} />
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
            },
          }}
        />
      </Card>
    </DashboardContent>
  );
}

export function MenuTableToolbar({ filters }) {
  const popover = usePopover();

  const handleClear = () => {
    filters.setState({ menu_name: '' });
  };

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
          value={filters.state.menu_name}
          onChange={(e) => filters.setState({ menu_name: e.target.value })}
          placeholder="Search by menu name..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                {filters.state.menu_name && (
                  <IconButton onClick={handleClear}>
                    <Iconify icon="eva:close-fill" sx={{ color: 'text.disabled' }} />
                  </IconButton>
                )}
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

export function MenuTableRow({ row, index, menuMap, handleDelete }) {
  const popover = usePopover();
  const confirm = useBoolean();

  return (
    <>
      <TableRow hover>
        <TableCell>{index}</TableCell>
        <TableCell>{row.portal_name}</TableCell>
        <TableCell>{menuMap[row.menu_id] || 'Parent Menu'}</TableCell>
        <TableCell>{row.menu_name}</TableCell>
        <TableCell>{row.menu_code}</TableCell>
        <TableCell>{row.menu_order_no}</TableCell>
        <TableCell>
          <IconButton onClick={popover.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>
      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
      >
        <MenuList>
          <MenuItem
            onClick={() => {
              confirm.onTrue();
            }}
          >
            <Iconify icon="solar:trash-bin-trash-bold" />
            Delete
          </MenuItem>
          <MenuItem component={RouterLink} to={paths.dashboard.menu_edit(row.id)}>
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