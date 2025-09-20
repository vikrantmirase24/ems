import { toast } from 'sonner';
import { useRef, useState, useEffect, useCallback } from 'react';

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
  { id: 'branch_name', label: 'Branch Name' },
  { id: 'branch_id', label: 'Branch Id', width: 180 },
  { id: 'branch_code', label: 'Branch Code', width: 220 },
  { id: 'email', label: 'Email Id', width: 180 },
  { id: 'mobile_number', label: 'Mobile Number', width: 100 },
  { id: '', width: 88 },
];

// ----------------------------------------------------------------------

export function BranchListView() {
  const table = useTable({ defaultRowsPerPage: 5 });
  const router = useRouter();
  const confirm = useBoolean();
  const [branchData, setBranchData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const popover = usePopover();
  const filters = useSetState({ branch_name: '' });
  const isFetching = useRef(false);

  const fetchData = useCallback(async () => {
    if (isFetching.current) {
      // console.log('Fetch skipped: Previous fetch still in progress');
      return;
    }
    isFetching.current = true;
    setIsLoading(true);
    try {
      const params = {};
      if (!filters.state.branch_name?.trim()) {
        params.page = table.page + 1;
        params.page_size = table.rowsPerPage;
      }
      if (filters.state.branch_name?.trim()) {
        params.search = filters.state.branch_name.trim();
      }

      const url = filters.state.branch_name?.trim()
        ? `${endpoints.branch.searchBranch}=${encodeURIComponent(params.search)}`
        : endpoints.branch.paginationBranch(params.page, params.page_size);

      console.log('Fetching URL:', url);
      const res = await axiosInstance.get(url);
      console.log('API Response:', res.data);
      setBranchData(res.data?.results || []);
      setTotalCount(res.data?.count || 0);
    } catch (err) {
      console.error('Fetch error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      setError('Failed to load branch data');
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [table.page, table.rowsPerPage, filters.state.branch_name]);

  useEffect(() => {
    const shouldFetch = !filters.state.branch_name?.trim() || filters.state.branch_name?.trim();
    if (shouldFetch) {
      fetchData();
    }
  }, [fetchData, filters.state.branch_name]);

  const handleDelete = async (id) => {
    if (!id) {
      console.error('Error: Branch ID is undefined');
      return;
    }
    try {
      const deleteUrl = endpoints.branch.DeleteBranch.replace(':id', id);
      await axiosInstance.delete(deleteUrl);
      setBranchData((prevData) => prevData.filter((branch) => branch.id !== id));
      setTotalCount((prev) => prev - 1);
      toast.success('Branch deleted successfully!');
      fetchData(); // Refetch to ensure data consistency
    } catch (err) {
      console.error('Error deleting branch:', err.response ? err.response.data : err);
      toast.error('Failed to delete branch');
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
  } else if (branchData.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No branches found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = branchData.map((row, index) => (
      <BranchTableRow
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
        heading="Branch List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Branch', href: paths.dashboard.branch },
          { name: 'List' },
        ]}
        action={
          <Button
            component={RouterLink}
            variant="contained"
            href={paths.dashboard.branch_new}
            startIcon={<Iconify icon="mingcute:add-line" />}
          >
            Add Branch
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      
      <Card>
        <BranchTableToolbar filters={filters} />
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

export function BranchTableToolbar({ filters }) {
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
          value={filters.state.branch_name}
          onChange={(e) => filters.setState({ branch_name: e.target.value })}
          placeholder="Search branch name..."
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
          <MenuItem onClick={popover.onClose}>
            <Iconify icon="solar:printer-minimalistic-bold" />
            Print
          </MenuItem>
          <MenuItem onClick={popover.onClose}>
            <Iconify icon="solar:import-bold" />
            Import
          </MenuItem>
          <MenuItem onClick={popover.onClose}>
            <Iconify icon="solar:export-bold" />
            Export
          </MenuItem>
        </MenuList>
      </CustomPopover>
    </Stack>
  );
}

export function BranchTableRow({ row, index, handleDelete }) {
  const popover = usePopover();
  const confirm = useBoolean();

  return (
    <>
      <TableRow hover>
        <TableCell>{index}</TableCell>
        <TableCell>{row.branch_name}</TableCell>
        <TableCell>{row.branch_id}</TableCell>
        <TableCell>{row.branch_code}</TableCell>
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
          <MenuItem component={RouterLink} to={paths.dashboard.branch_edit(row.id)}>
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