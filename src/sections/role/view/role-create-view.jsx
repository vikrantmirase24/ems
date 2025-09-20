// import { z as zod } from "zod";
// import React, { useState, useRef, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useForm, Controller } from "react-hook-form";
// import Box from "@mui/material/Box";
// import Card from "@mui/material/Card";
// import Stack from "@mui/material/Stack";
// import Grid from "@mui/material/Unstable_Grid2";
// import TextField from "@mui/material/TextField";
// import Typography from "@mui/material/Typography";
// import Checkbox from "@mui/material/Checkbox";
// import LoadingButton from "@mui/lab/LoadingButton";
// import Table from "@mui/material/Table";
// import MenuItem from "@mui/material/MenuItem";
// import TableBody from "@mui/material/TableBody";
// import TableCell from "@mui/material/TableCell";
// import TableRow from "@mui/material/TableRow";
// import TableHead from "@mui/material/TableHead";
// import TableContainer from "@mui/material/TableContainer";
// import Paper from "@mui/material/Paper";
// import Alert from "@mui/material/Alert";
// // import { toast } from "src/components/snackbar";
// import { paths } from "src/routes/paths";
// import axiosInstance, { endpoints } from "src/utils/axios";
// import { Form, Field } from "src/components/hook-form";
// import { DashboardContent } from "src/layouts/dashboard";
// import { CustomBreadcrumbs } from "src/components/custom-breadcrumbs";

import { z as zod } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// import { useRef, useState, useEffect } from 'react';
import React, {useRef, useState, useEffect } from "react";

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Grid from '@mui/material/Unstable_Grid2';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// import { toast } from 'src/components/snackbar';

function RolePermissionTable({ selected, handleCheckboxChange, handleColumnCheckboxChange, menuData, control, setValue }) {
  const columns = ["List/View", "Add", "Edit", "Delete", "Print", "Export", "Send SMS", "API Limit"];
  const headerStyle = {
    backgroundColor: '#DFF5EC', // Light green
    fontWeight: 'bold',
    color: '#005F3C',           // Dark green
    padding: '6px 4px',         // Reduced padding for header cells (vertical: 6px, horizontal: 4px)
  };
  const checkboxCellStyle = {
    padding: '2px',             // Minimal padding for checkbox columns
    width: '50px',              // Reduced width for checkbox columns
    minWidth: '30px',           // Reduced minWidth
    verticalAlign: 'middle',    // Center content vertically
  };
  const apiLimitCellStyle = {
    padding: '2px',             // Minimal padding for API Limit column
    width: '90px',              // Increased width to accommodate wider TextField
    minWidth: '90px',           // Increased minWidth
    verticalAlign: 'middle',    // Center content vertically
  };
  const menuCellStyle = {
    padding: '3px 5px',         // Slightly larger padding for menu columns for readability
    width: '80px',              // Reduced width for menu columns
    minWidth: '60px',           // Reduced minWidth for menu columns
    verticalAlign: 'middle',    // Center content vertically
  };
  const checkboxStyle = {
    transform: 'scale(0.8)',    // Reduce checkbox size to 80% of default
    padding: '2px',             // Maintain minimal padding
  };
  const rowStyle = {
    height: '48px',             // Fixed row height to match TextField rows
  };
  const apiLimitPlaceholderStyle = {
    fontSize: '0.75rem',
    lineHeight: '40px',         // Match TextField height with label
    textAlign: 'center',
  };

  return (
    <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
      <Table size="small" sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow sx={rowStyle}>
            <TableCell sx={{ ...headerStyle, ...menuCellStyle }}>Parent Menu</TableCell>
            <TableCell sx={{ ...headerStyle, ...menuCellStyle }}>Sub Menu</TableCell>
            {columns.map((column, colIndex) => (
              <TableCell
                key={column}
                align="center"
                sx={{
                  ...headerStyle,
                  ...(column === "API Limit" ? apiLimitCellStyle : checkboxCellStyle),
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {column}
                  {column !== "API Limit" && (
                    <Checkbox
                      onChange={() => handleColumnCheckboxChange(colIndex)}
                      checked={
                        menuData.every(
                          (menu) =>
                            (selected[menu.id]?.[colIndex] || false) &&
                            menu.subMenus.every((submenu) => selected[submenu.id]?.[colIndex] || false)
                        )
                      }
                      sx={checkboxStyle} // Apply smaller checkbox style
                    />
                  )}
                </Box>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {menuData.map((menu) => (
            <React.Fragment key={`menu-${menu.id}`}>
              <TableRow sx={rowStyle}>
                <TableCell sx={{ ...menuCellStyle }}>{menu.menu_name}</TableCell>
                <TableCell sx={{ ...menuCellStyle }} />
                {columns.map((column, colIndex) => (
                  <TableCell
                    key={`menu-${menu.id}-${colIndex}`}
                    align="center"
                    sx={{
                      ...(column === "API Limit" ? apiLimitCellStyle : checkboxCellStyle),
                    }}
                  >
                    {column === "API Limit" ? (
                      menu.subMenus.length === 0 ? (
                        <Controller
                          name={`apiLimit_${menu.id}`}
                          control={control}
                          defaultValue=""
                          render={({ field }) => (
                            <TextField
                              type="number"
                              label="Limit"
                              variant="outlined"
                              size="small"
                              {...field}
                              value={field.value ?? ""}
                              onChange={(e) => {
                                const {value} = e.target;
                                field.onChange(value);
                                setValue(`apiLimit_${menu.id}`, value, { shouldValidate: true });
                              }}
                              InputProps={{ inputProps: { min: 0 } }}
                              sx={{ width: '80px', fontSize: '0.75rem' }} // Match TextField width
                            />
                          )}
                        />
                      ) : (
                        <Typography sx={apiLimitPlaceholderStyle}>-</Typography>
                      )
                    ) : (
                      <Checkbox
                        checked={selected[menu.id]?.[colIndex] || false}
                        onChange={() => handleCheckboxChange(menu.id, colIndex)}
                        sx={checkboxStyle} // Apply smaller checkbox style
                      />
                    )}
                  </TableCell>
                ))}
              </TableRow>

              {menu.subMenus.map((submenu) => (
                <TableRow key={`submenu-${submenu.id}`} sx={rowStyle}>
                  <TableCell sx={{ ...menuCellStyle }} />
                  <TableCell sx={{ ...menuCellStyle }}>{submenu.menu_name}</TableCell>
                  {columns.map((column, colIndex) => (
                    <TableCell
                      key={`submenu-${submenu.id}-${colIndex}`}
                      align="center"
                      sx={{
                        ...(column === "API Limit" ? apiLimitCellStyle : checkboxCellStyle),
                      }}
                    >
                      {column === "API Limit" ? (
                        <Controller
                          name={`apiLimit_${submenu.id}`}
                          control={control}
                          defaultValue=""
                          render={({ field }) => (
                            <TextField
                              type="number"
                              label="Limit"
                              variant="outlined"
                              size="small"
                              {...field}
                              value={field.value ?? ""}
                              onChange={(e) => {
                                const {value} = e.target;
                                field.onChange(value);
                                setValue(`apiLimit_${submenu.id}`, value, { shouldValidate: true });
                              }}
                              InputProps={{ inputProps: { min: 0 } }}
                              sx={{ width: '80px', fontSize: '0.75rem' }} // Increased TextField width
                            />
                          )}
                        />
                      ) : (
                        <Checkbox
                          checked={selected[submenu.id]?.[colIndex] || false}
                          onChange={() => handleCheckboxChange(submenu.id, colIndex)}
                          sx={checkboxStyle} // Apply smaller checkbox style
                        />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function RoleCreateView() {
  const [menuData, setMenuData] = useState([]);
  const [selected, setSelected] = useState({});
  const [selectAll, setSelectAll] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [portalOptions, setPortalOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const isFetching = useRef(false);

  const RoleSchema = zod.object({
    role_name: zod.string().min(1, { message: "Role Name is required!" }),
    role_code: zod.string().min(1, { message: "Role Code is required!" }),
    portal_id: zod.preprocess(
      (val) => (typeof val === "string" ? Number(val) : val),
      zod.number().min(1, { message: "Portal is required!" })
    ),
  });

  const methods = useForm({
    resolver: zodResolver(RoleSchema),
    defaultValues: {
      role_name: "",
      role_code: "",
      portal_id: "0",
    },
  });

  const { control, register, setValue, watch, formState: { errors }, getValues } = methods;

  const handleCheckboxChange = (menuId, colIndex) => {
    setSelected((prev) => {
      const updated = { ...prev };
      updated[menuId] = updated[menuId] || new Array(8).fill(false);
      updated[menuId][colIndex] = !updated[menuId][colIndex];

      let parentMenu = menuData.find((menu) => menu.id === menuId);
      if (parentMenu) {
        // If the clicked checkbox is in a parent menu, update all sub-menus
        parentMenu.subMenus.forEach((submenu) => {
          updated[submenu.id] = updated[submenu.id] || new Array(8).fill(false);
          updated[submenu.id][colIndex] = updated[menuId][colIndex];
        });
      } else {
        // If the clicked checkbox is in a submenu, update the parent menu's checkbox
        parentMenu = menuData.find((menu) =>
          menu.subMenus.some((submenu) => submenu.id === menuId)
        );
        if (parentMenu) {
          updated[parentMenu.id] = updated[parentMenu.id] || new Array(8).fill(false);
          // Update parent checkbox based on all submenus
          updated[parentMenu.id][colIndex] = parentMenu.subMenus.every(
            (submenu) => updated[submenu.id]?.[colIndex] || false
          );
        }
      }

      return updated;
    });
  };

  const handleColumnCheckboxChange = (colIndex) => {
    setSelected((prev) => {
      const updated = { ...prev };
      const allChecked = menuData.every(
        (menu) =>
          (updated[menu.id]?.[colIndex] || false) &&
          menu.subMenus.every((submenu) => updated[submenu.id]?.[colIndex] || false)
      );

      menuData.forEach((menu) => {
        updated[menu.id] = updated[menu.id] || new Array(8).fill(false);
        updated[menu.id][colIndex] = !allChecked;
        menu.subMenus.forEach((submenu) => {
          updated[submenu.id] = updated[submenu.id] || new Array(8).fill(false);
          updated[submenu.id][colIndex] = !allChecked;
        });
      });

      return updated;
    });
  };

  const handleSelectAll = () => {
    const allSelected = !selectAll;
    const newState = {};

    menuData.forEach((menu) => {
      newState[menu.id] = new Array(8).fill(allSelected);
      menu.subMenus.forEach((submenu) => {
        newState[submenu.id] = new Array(8).fill(allSelected);
      });
    });

    setSelected(newState);
    setSelectAll(allSelected);
  };

  useEffect(() => {
    const fetchPortal = async () => {
      try {
        const response = await axiosInstance.get(endpoints.portal.GetAllPortal);
        const portals = response.data.results;
        if (Array.isArray(portals)) {
          setPortalOptions([
            { label: "None", value: "0" },
            ...portals.map((portal) => ({
              label: portal.portal_name,
              value: String(portal.id),
            })),
          ]);
          setValue("portal_id", "0");
        } else {
          setErrorMsg("Unexpected response format: portal data is not an array");
        }
      } catch (error) {
        setErrorMsg("Failed to fetch portal");
      }
    };

    fetchPortal();
  }, [setValue]);

  useEffect(() => {
    if (isFetching.current) return;
    isFetching.current = true;

    const fetchMenus = async () => {
      try {
        const response = await axiosInstance.get(endpoints.menu.GetMenu);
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
              })),
            });
          }
        });

        setMenuData(structuredMenus);

        const initialSelected = {};
        const initialFormValues = {};

        structuredMenus.forEach((menu) => {
          initialSelected[menu.id] = new Array(8).fill(false);
          if (menu.subMenus.length === 0) {
            initialFormValues[`apiLimit_${menu.id}`] = "";
          }
          menu.subMenus.forEach((submenu) => {
            initialSelected[submenu.id] = new Array(8).fill(false);
            initialFormValues[`apiLimit_${submenu.id}`] = "";
          });
        });

        setSelected(initialSelected);
        methods.reset({
          ...methods.getValues(),
          ...initialFormValues,
        });
      } catch (error) {
        const msg = error.response?.data?.message || "Failed to load menus. Please try again later.";
        setErrorMsg(msg);
      } finally {
        isFetching.current = false;
      }
    };

    fetchMenus();
  }, [methods]);

  const handleSubmit = async (data) => {
    try {
      const permission = [];

      menuData.forEach((menu) => {
        const apiLimit = menu.subMenus.length === 0 ? getValues(`apiLimit_${menu.id}`) : "0";
        permission.push({
          menu_id: menu.id,
          view: selected[menu.id]?.[0] || false,
          add: selected[menu.id]?.[1] || false,
          edit: selected[menu.id]?.[2] || false,
          delete: selected[menu.id]?.[3] || false,
          print: selected[menu.id]?.[4] || false,
          export: selected[menu.id]?.[5] || false,
          sms_send: selected[menu.id]?.[6] || false,
          api_limit: apiLimit !== "" ? String(apiLimit) : "0",
        });

        menu.subMenus.forEach((submenu) => {
          const subApiLimit = getValues(`apiLimit_${submenu.id}`);
          permission.push({
            menu_id: submenu.id,
            view: selected[submenu.id]?.[0] || false,
            add: selected[submenu.id]?.[1] || false,
            edit: selected[submenu.id]?.[2] || false,
            delete: selected[submenu.id]?.[3] || false,
            print: selected[submenu.id]?.[4] || false,
            export: selected[submenu.id]?.[5] || false,
            sms_send: selected[submenu.id]?.[6] || false,
            api_limit: subApiLimit !== "" ? String(subApiLimit) : "0",
          });
        });
      });

      const finalData = {
        role_name: data.role_name,
        role_code: data.role_code,
        portal_id: Number(data.portal_id),
        permission,
      };

      setLoading(true);
      setErrorMsg("");
      setSuccessMsg("");

      const response = await axiosInstance.post(endpoints.role.AddRole, finalData);
      navigate(paths.dashboard.role, {
        state: { successMsg: "Role added successfully!" },
      });

      methods.reset();
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to create role";
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(""), 10000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <Box sx={{ marginLeft: { xs: -2, md: -3 }, marginRight: { xs: -2, md: -3 } }}>
        <CustomBreadcrumbs
          heading="Add Role"
          links={[
            { name: "Dashboard", href: paths.dashboard.root },
            { name: "Role", href: paths.dashboard.role_new },
            { name: "Add Role" },
          ]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />

        <Grid container spacing={6}>
          <Grid xs={12}>
            <Card sx={{ p: 4, boxShadow: 2, borderRadius: 1 }}>
              {!!errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}
              {!!successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>}

              <Form methods={methods} onSubmit={methods.handleSubmit(handleSubmit)}>
                <Typography variant="h6" sx={{ mb: 2, color: "primary.main" }}>
                  Basic Role Information
                </Typography>

                <Grid container spacing={2}>
                  <Grid xs={12} sm={4}>
                    <TextField
                      fullWidth
                      select
                      label="Select Portal"
                      error={!!errors.portal_id}
                      helperText={errors.portal_id?.message}
                      {...register("portal_id")}
                      value={watch("portal_id") || "0"}
                      onChange={(e) => setValue("portal_id", e.target.value, { shouldValidate: true })}
                    >
                      {portalOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid xs={12} sm={4}>
                    <Field.Text name="role_name" label="Role Name *" />
                  </Grid>

                  <Grid xs={12} sm={4}>
                    <Field.Text name="role_code" label="Role Code *" />
                  </Grid>
                </Grid>

                <Box sx={{ mt: 4 }}>
                  <Typography variant="h6" sx={{ mb: 2, color: "primary.main" }}>
                    Assign Role Permissions
                  </Typography>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                    <Checkbox checked={selectAll} onChange={handleSelectAll} sx={{ transform: 'scale(0.8)', padding: '2px' }} />
                    <Typography variant="body1">Select All Permissions</Typography>
                  </Box>

                  <RolePermissionTable
                    selected={selected}
                    handleCheckboxChange={handleCheckboxChange}
                    handleColumnCheckboxChange={handleColumnCheckboxChange}
                    menuData={menuData}
                    control={control}
                    setValue={setValue}
                  />
                </Box>

                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 4 }}>
                  <LoadingButton variant="contained" type="submit" loading={loading}>
                    Create Role
                  </LoadingButton>
                </Stack>
              </Form>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </DashboardContent>
  );
}