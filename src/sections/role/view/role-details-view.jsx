import { useParams, useNavigate } from "react-router-dom";
import React, { useRef, useState,  useEffect, useCallback } from "react";

import Card from "@mui/material/Card";
import Alert from "@mui/material/Alert";

import { DashboardContent } from "src/layouts/dashboard";

import { CustomBreadcrumbs } from "src/components/custom-breadcrumbs";
// import Stack from "@mui/material/Stack";

import Table from "@mui/material/Table";
import MenuItem from "@mui/material/MenuItem";
import TableRow from "@mui/material/TableRow";
import TableHead from "@mui/material/TableHead";
import TableCell from "@mui/material/TableCell";
import Grid from "@mui/material/Unstable_Grid2";
import TextField from "@mui/material/TextField";
import TableBody from "@mui/material/TableBody";
import Typography from "@mui/material/Typography";
import TableContainer from "@mui/material/TableContainer";

import { paths } from "src/routes/paths";

import axiosInstance, { endpoints } from "src/utils/axios";


function RolePermissionTable({ permissions, menuData }) {
  const columns = [
    "List/View",
    "Add",
    "Edit",
    "Delete",
    "Print",
    "Export",
    "Send SMS",
    "API Limit",
  ];

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Parent Menu</TableCell>
            <TableCell>Sub Menu</TableCell>
            {columns.map((column) => (
              <TableCell key={column} align="center">
                {column}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {menuData.map((menu) => (
            <React.Fragment key={menu.id}>
              <TableRow>
                <TableCell>{menu.menu_name}</TableCell>
                <TableCell />
                {columns.map((column, colIndex) => {
                  const perm = permissions[menu.id];
                  return (
                    <TableCell key={colIndex} align="center">
                      {column === "API Limit"
                        ? perm?.api_limit || ""
                        : perm?.[colIndex] ? "✅" : "❌"}
                    </TableCell>
                  );
                })}
              </TableRow>
              {menu.subMenus.map((submenu) => (
                <TableRow key={submenu.id}>
                  <TableCell />
                  <TableCell>{submenu.menu_name}</TableCell>
                  {columns.map((column, colIndex) => {
                    const perm = permissions[submenu.id];
                    return (
                      <TableCell key={colIndex} align="center">
                        {column === "API Limit"
                          ? perm?.api_limit || ""
                          : perm?.[colIndex] ? "✅" : "❌"}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function RoleDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [roleData, setRoleData] = useState(null);
  const [menuData, setMenuData] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [portalOptions, setPortalOptions] = useState([{ label: "None", value: "0" }]);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const isFetchingPortal = useRef(false);
  const isFetchingMenus = useRef(false);
  const isFetchingRole = useRef(false);
  const roleFetched = useRef(false);
  const renderCount = useRef(0);

  // Debug render count
  renderCount.current += 1;
  // console.log(`RoleDetailsView rendered ${renderCount.current} times`);

  const fetchPortal = useCallback(async () => {
    if (isFetchingPortal.current) return;
    isFetchingPortal.current = true;
    try {
      const response = await axiosInstance.get(endpoints.portal.GetAllPortal);
      // console.log('Fetched Portals:', response.data.results);
      const portals = response.data.results;
      if (Array.isArray(portals)) {
        const formattedPortals = [
          { label: "None", value: "0" },
          ...portals.map((portal) => ({
            label: portal.portal_name,
            value: String(portal.id),
          })),
        ];
        setPortalOptions(formattedPortals);
      } else {
        setErrorMsg("Unexpected response format: portal data is not an array");
      }
    } catch (error) {
      console.error('Failed to fetch portals:', error);
      setErrorMsg('Failed to fetch portals');
    } finally {
      isFetchingPortal.current = false;
    }
  }, []);

  const fetchMenus = useCallback(async () => {
    if (isFetchingMenus.current) return;
    isFetchingMenus.current = true;
    try {
      const response = await axiosInstance.get(endpoints.menu.GetMenu);
      // console.log('Fetched Menus:', response.data.results);
      const menus = response.data.results;
      const structuredMenus = [];

      menus.forEach((menu) => {
        if (menu.menu_id === 0) {
          const subMenus = menus.filter((submenu) => submenu.menu_id === menu.id);
          structuredMenus.push({
            id: menu.id,
            menu_name: menu.menu_name,
            subMenus: subMenus.map((submenu) => ({
              id: submenu.id,
              menu_name: submenu.menu_name,
              api_limit: "",
            })),
            api_limit: "",
          });
        }
      });

      setMenuData(structuredMenus);
    } catch (error) {
      console.error('Failed to fetch menus:', error);
      setErrorMsg('Failed to load menus');
    } finally {
      isFetchingMenus.current = false;
    }
  }, []);

  const fetchRoleData = useCallback(async () => {
    if (!id || isFetchingRole.current || roleFetched.current) return;
    isFetchingRole.current = true;
    setLoading(true);
    try {
      const response = await axiosInstance.get(endpoints.role.getRoleById(id));
      // console.log('Fetched Role Data:', response.data);
      const role = response.data.data;

      if (!role || !role.id) {
        throw new Error("Role not found in response");
      }

      // console.log('Selected Role:', role);

      setRoleData({
        role_name: role.role_name || "",
        role_code: role.role_code || "",
        portal_id: String(role.portal_id) || "0",
      });

      const permissionsMap = {};
      (role.permissions || []).forEach((perm) => {
        permissionsMap[perm.menu_id] = {
          0: perm.view,
          1: perm.add,
          2: perm.edit,
          3: perm.delete,
          4: perm.print,
          5: perm.export,
          6: perm.sms_send,
          api_limit: String(perm.api_limit) || "",
        };
      });
      setPermissions(permissionsMap);
      roleFetched.current = true;
    } catch (error) {
      console.error('Failed to fetch role data:', error);
      setErrorMsg('Failed to load role data');
    } finally {
      setLoading(false);
      isFetchingRole.current = false;
    }
  }, [id]);

  useEffect(() => {
    // console.log('useEffect triggered for fetchPortal, fetchMenus');
    fetchPortal();
    fetchMenus();
  }, [fetchPortal, fetchMenus]);

  useEffect(() => {
    if (id) {
      // console.log('useEffect triggered for fetchRoleData');
      fetchRoleData();
    }
  }, [fetchRoleData, id]);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Role Details"
        links={[
          { name: "Dashboard", href: paths.dashboard.root },
          { name: "Role", href: paths.dashboard.role },
          { name: "Role Details" },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Grid container spacing={6}>
        <Grid xs={12} md={12} lg={12}>
          <Card sx={{ p: 3 }}>
            {!!errorMsg && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {errorMsg}
              </Alert>
            )}
            {loading ? (
              <Typography>Loading...</Typography>
            ) : roleData ? (
              <Grid container spacing={3}>
                <Grid xs={12} sm={4}>
                  <TextField
                    fullWidth
                    select
                    label="Select Portal"
                    value={roleData.portal_id || "0"}
                    disabled
                  >
                    {portalOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Role Name"
                    value={roleData.role_name}
                    disabled
                  />
                </Grid>
                <Grid xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Role Code"
                    value={roleData.role_code}
                    disabled
                  />
                </Grid>
                <Grid xs={12}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Role Permissions
                  </Typography>
                  <RolePermissionTable
                    permissions={permissions}
                    menuData={menuData}
                  />
                </Grid>
              </Grid>
            ) : (
              <Typography>No role data available</Typography>
            )}
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}