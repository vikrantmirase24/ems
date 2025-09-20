import { useRef, useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';
import { usePopover, CustomPopover } from 'src/components/custom-popover';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import {
  useTable,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

const TABLE_HEAD = [
  { id: 'sr_no', label: 'Sr. No.', width: 50 },
  { id: 'name', label: 'Dealer Name', width: 180 },
  { id: 'email', label: 'Email Id', width: 220 },
  { id: 'mobile_number', label: 'Mobile Number', width: 100 },
  { id: '', width: 88 },
];

export function SubDealerListView() {
  const table = useTable({ defaultRowsPerPage: 5 });
  const navigate = useNavigate();
  const location = useLocation();
  const confirm = useBoolean();
  const [dealerData, setDealerData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const filters = useSetState({ dealer_name: '' });
  const isFetching = useRef(false);

  // Handle success message from navigation
  useEffect(() => {
    if (location.state?.successMsg) {
      setSuccessMsg(location.state.successMsg);
      navigate(location.pathname, { replace: true, state: {} });
      const timer = setTimeout(() => setSuccessMsg(''), 2000);
      return () => clearTimeout(timer);
    }
    return undefined; // Ensure consistent return
  }, [location, navigate]);

  const fetchData = useCallback(async () => {
    if (isFetching.current) {
      return;
    }
    isFetching.current = true;
    setIsLoading(true);
    setError(null); // Clear previous errors
    try {
      let url = endpoints.sub_dealer.GetAllSubDealer;
      const params = {};

      if (filters.state.dealer_name?.trim()) {
        url = endpoints.sub_dealer.searchSubDealer;
        params.search = filters.state.dealer_name.trim(); // Use 'search' parameter
        // Add pagination for search results
        params.page = table.page + 1;
        params.page_size = table.rowsPerPage;
      } else {
        url = endpoints.sub_dealer.paginationSubDealer(table.page + 1, table.rowsPerPage);
      }

      console.log('Fetching URL:', `${url}?${new URLSearchParams(params).toString()}`);
      const res = await axiosInstance.get(url, { params });
      console.log('API Response:', res.data);

      // Handle different response structures
      const results = Array.isArray(res.data) ? res.data : res.data?.results || [];
      const count = res.data?.count ?? results.length;

      if (results.length === 0 && filters.state.dealer_name?.trim()) {
        setError('No sub dealers found matching your search.');
      }

      setDealerData(results);
      setTotalCount(count);
    } catch (err) {
      console.error('Fetch error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      setError('Failed to load sub dealer data');
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [table.page, table.rowsPerPage, filters.state.dealer_name]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (filters.state.dealer_name?.trim()) {
      console.log('Search query changed, resetting page to 0');
      table.onChangePage(null, 0);
    }
  }, [filters.state.dealer_name, table]);

  const handleDelete = useCallback(
    async (id) => {
      if (!id) {
        console.error('Error: Sub Dealer ID is undefined');
        setError('Sub Dealer ID is undefined');
        return;
      }
      try {
        const deleteUrl = endpoints.sub_dealer.DeleteSubDealer.replace(':id', id);
        await axiosInstance.delete(deleteUrl);
        setDealerData((prevData) => prevData.filter((dealer) => dealer.id !== id));
        setTotalCount((prev) => prev - 1);
        setSuccessMsg('Sub Dealer deleted successfully!');
        setTimeout(() => {
          setSuccessMsg('');
          navigate(paths.dashboard.sub_dealer, {
            state: { successMsg: 'Sub Dealer deleted successfully!' },
          });
        }, 2000);
        fetchData();
      } catch (err) {
        console.error('Error deleting sub dealer:', err.response ? err.response.data : err);
        setError('Failed to delete sub dealer');
      } finally {
        confirm.onFalse();
      }
    },
    [fetchData, confirm, navigate]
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
  } else if (dealerData.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No sub dealers found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = dealerData.map((row, index) => (
      <DealerTableRow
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
        heading="Sub Dealer List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Sub Dealer', href: paths.dashboard.sub_dealer },
          { name: 'List' },
        ]}
        action={
          <Button
            component={RouterLink}
            variant="contained"
            href={paths.dashboard.sub_dealer_new}
            startIcon={<Iconify icon="mingcute:add-line" />}
          >
            Add Sub Dealer
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      <Card sx={{ mt: 3, p: 2 }}>
        {!!error && (
          <Alert severity="error" onClose={() => setError('')} sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        {!!successMsg && (
          <Alert severity="success" onClose={() => setSuccessMsg('')} sx={{ mb: 3 }}>
            {successMsg}
          </Alert>
        )}
        <DealerTableToolbar filters={filters} />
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

export function DealerTableToolbar({ filters }) {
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
          value={filters.state.dealer_name}
          onChange={(e) => filters.setState({ dealer_name: e.target.value })}
          placeholder="Search by sub dealer name..."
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

      <CustomPopover open={popover.open} anchorEl={popover.anchorEl} onClose={popover.onClose}>
        <MenuList>
          {/* Add any toolbar-specific actions here if needed */}
        </MenuList>
      </CustomPopover>
    </Stack>
  );
}

export function DealerTableRow({ row, index, handleDelete }) {
  const popover = usePopover();
  const confirm = useBoolean();

  return (
    <>
      <TableRow hover>
        <TableCell>{index}</TableCell>
        <TableCell>{row.name}</TableCell>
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
          <MenuItem onClick={() => confirm.onTrue()}>
            <Iconify icon="solar:trash-bin-trash-bold" />
            Delete
          </MenuItem>
          <MenuItem component={RouterLink} href={paths.dashboard.sub_dealer_edit(row.id)}>
            <Iconify icon="solar:pen-bold" />
            Edit
          </MenuItem>
        </MenuList>
      </CustomPopover>

      <ConfirmDialog
        open={confirm.value}
        onClose={confirm.onFalse}
        title="Delete"
        content="Are you sure you want to delete this sub dealer?"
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