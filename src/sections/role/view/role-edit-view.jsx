import { z as zod } from "zod";
import {useForm, Controller} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams,useNavigate  } from "react-router-dom";
import React, {  useRef,useState, useEffect, useCallback } from "react";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Checkbox from "@mui/material/Checkbox";
import MenuItem from "@mui/material/MenuItem";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import Grid from "@mui/material/Unstable_Grid2";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import LoadingButton from "@mui/lab/LoadingButton";
import TableContainer from "@mui/material/TableContainer";

import { paths } from "src/routes/paths";

import axiosInstance, { endpoints } from "src/utils/axios";

import { DashboardContent } from "src/layouts/dashboard";

import { toast } from "src/components/snackbar";
import { Form, Field } from "src/components/hook-form";
import { CustomBreadcrumbs } from "src/components/custom-breadcrumbs";

function RolePermissionTable({ selected, handleCheckboxChange, handleColumnCheckboxChange, menuData, control }) {
  const columns = ["List/View", "Add", "Edit", "Delete", "Print", "Export", "Send SMS", "API Limit"];
  const headerStyle = {
    backgroundColor: '#DFF5EC',
    fontWeight: 'bold',
    color: '#005F3C',
    padding: '6px 4px',
  };
  const checkboxCellStyle = {
    padding: '2px',
    width: '70px',
    minWidth: '40px',
  };
  const apiLimitCellStyle = {
    padding: '2px',
    width: '70px',
    minWidth: '70px',
  };
  const menuCellStyle = {
    padding: '3px 5px',
    minWidth: '100px',
  };

  return (
    <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
      <Table size="small" sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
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
                      sx={{ padding: '2px' }}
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
              <TableRow>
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
                      <Controller
                        key={`apiLimit_${menu.id}`}
                        name={`apiLimit_${menu.id}`}
                        control={control}
                        render={({ field }) => {
                          console.log(`Rendering TextField for apiLimit_${menu.id}:`, field.value);
                          return (
                            <TextField
                              type="number"
                              label="Limit"
                              variant="outlined"
                              size="small"
                              {...field}
                              InputProps={{ inputProps: { min: 0 } }}
                              sx={{ width: '60px', fontSize: '0.75rem' }}
                            />
                          );
                        }}
                      />
                    ) : (
                      <Checkbox
                        checked={selected[menu.id]?.[colIndex] || false}
                        onChange={() => handleCheckboxChange(menu.id, colIndex)}
                        sx={{ padding: '2px' }}
                      />
                    )}
                  </TableCell>
                ))}
              </TableRow>
              {menu.subMenus.map((submenu) => (
                <TableRow key={`submenu-${submenu.id}`}>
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
                          key={`apiLimit_${submenu.id}`}
                          name={`apiLimit_${submenu.id}`}
                          control={control}
                          render={({ field }) => {
                            console.log(`Rendering TextField for apiLimit_${submenu.id}:`, field.value);
                            return (
                              <TextField
                                type="number"
                                label="Limit"
                                variant="outlined"
                                size="small"
                                {...field}
                                InputProps={{ inputProps: { min: 0 } }}
                                sx={{ width: '60px', fontSize: '0.75rem' }}
                              />
                            );
                          }}
                        />
                      ) : (
                        <Checkbox
                          checked={selected[submenu.id]?.[colIndex] || false}
                          onChange={() => handleCheckboxChange(submenu.id, colIndex)}
                          sx={{ padding: '2px' }}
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

export function RoleEditView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [menuData, setMenuData] = useState([]);
  const [selected, setSelected] = useState({});
  const [selectAll, setSelectAll] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [portalOptions, setPortalOptions] = useState([{ label: "None", value: "0" }]);
  const [loading, setLoading] = useState(false);
  const [permissionsData, setPermissionsData] = useState([]);
  const isFetching = useRef({ portal: false, menus: false, role: false });
  const mounted = useRef(true);
  const isEditMode = !!id;
  const isFetched = useRef(false);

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

  const { control, setValue, getValues, watch } = methods;

  const initializeSelectedState = useCallback((menus) => {
    const initialSelected = {};
    const initialFormValues = {};

    menus.forEach((menu) => {
      initialSelected[menu.id] = new Array(8).fill(false);
      initialFormValues[`apiLimit_${menu.id}`] = "";
      menu.subMenus.forEach((submenu) => {
        initialSelected[submenu.id] = new Array(8).fill(false);
        initialFormValues[`apiLimit_${submenu.id}`] = "";
      });
    });

    return { initialSelected, initialFormValues };
  }, []);

  const fetchAllData = useCallback(async () => {
    if (isFetching.current.portal || isFetching.current.menus || (isEditMode && isFetching.current.role) || !mounted.current || isFetched.current) {
      return { success: false };
    }

    try {
      // Fetch portals first
      isFetching.current.portal = true;
      const portalResponse = await axiosInstance.get(endpoints.portal.GetAllPortal);
      const portals = portalResponse.data.results || portalResponse.data;
      let formattedPortals = [{ label: "None", value: "0" }];
      if (Array.isArray(portals)) {
        formattedPortals = [
          { label: "None", value: "0" },
          ...portals.map((portal) => ({
            label: portal.portal_name,
            value: String(portal.id),
          })),
        ];
        setPortalOptions(formattedPortals);
        if (!isEditMode && getValues("portal_id") === "0") {
          setValue("portal_id", "0", { shouldValidate: true });
        }
      } else {
        throw new Error("Unexpected response format: portal data is not an array");
      }

      // Fetch menus
      isFetching.current.menus = true;
      const menuResponse = await axiosInstance.get(endpoints.menu.GetMenu);
      const menus = menuResponse.data.results || menuResponse.data;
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

      // Initialize selected state and form values
      const { initialSelected, initialFormValues } = initializeSelectedState(structuredMenus);
      setSelected(initialSelected);
      Object.entries(initialFormValues).forEach(([key, value]) => {
        setValue(key, value, { shouldValidate: false });
      });

      // Fetch role data if in edit mode
      if (isEditMode) {
        isFetching.current.role = true;
        setLoading(true);
        const roleResponse = await axiosInstance.get(endpoints.role.getRoleById(id));
        const role = roleResponse.data.data || (roleResponse.data.results && roleResponse.data.results.find((r) => r.id === Number(id)));

        if (!role) {
          throw new Error("Role not found");
        }

        setValue("role_name", role.role_name || "", { shouldValidate: true });
        setValue("role_code", role.role_code || "", { shouldValidate: true });

        // Use the updated portalOptions to find the portal_id
        const portalId = formattedPortals.find((p) => p.label === role.portal_name)?.value || "0";
        setValue("portal_id", portalId, { shouldValidate: true });

        const permissionsMap = {};
        const filteredPerms = Array.isArray(role.permissions) ? role.permissions : [];
        setPermissionsData(filteredPerms);

        // Validate menu_id against menuData to ensure only valid fields are updated
        const validMenuIds = new Set([
          ...structuredMenus.map((menu) => menu.id),
          ...structuredMenus.flatMap((menu) => menu.subMenus.map((submenu) => submenu.id)),
        ]);

        filteredPerms.forEach((perm) => {
          if (validMenuIds.has(perm.menu_id)) {
            permissionsMap[perm.menu_id] = [
              perm.view || false,
              perm.add || false,
              perm.edit || false,
              perm.delete || false,
              perm.print || false,
              perm.export || false,
              perm.sms_send || false,
              false,
            ];
          }
        });

        setSelected((prev) => ({
          ...prev,
          ...permissionsMap,
        }));
      }

      isFetched.current = true;
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to fetch data";
      setErrorMsg(errorMessage);
      toast.error(errorMessage);
      return { success: false };
    } finally {
      isFetching.current = { portal: false, menus: false, role: false };
      setLoading(false);
    }
  }, [isEditMode, id, setValue, getValues, initializeSelectedState]);

  // Re-apply api_limit values after menuData and permissionsData are set
  useEffect(() => {
    if (isEditMode && menuData.length > 0 && permissionsData.length > 0) {
      const validMenuIds = new Set([
        ...menuData.map((menu) => menu.id),
        ...menuData.flatMap((menu) => menu.subMenus.map((submenu) => submenu.id)),
      ]);

      permissionsData.forEach((perm) => {
        if (validMenuIds.has(perm.menu_id)) {
          const apiLimitValue = perm.api_limit !== undefined && perm.api_limit !== null ? String(perm.api_limit) : "";
          setValue(`apiLimit_${perm.menu_id}`, apiLimitValue, { shouldValidate: true });
          console.log(`Re-applied apiLimit_${perm.menu_id}:`, apiLimitValue, `Form state:`, getValues(`apiLimit_${perm.menu_id}`));
        }
      });
    }
  }, [menuData, permissionsData, isEditMode, setValue, getValues]);

  useEffect(() => {
    let cleanup = false;

    fetchAllData().then(({ success }) => {
      if (!mounted.current || cleanup) return;
      if (!success) {
        console.log("Data fetching skipped or failed");
      }
    });

    return () => {
      cleanup = true;
      mounted.current = false;
    };
  }, [fetchAllData]);

  const handleCheckboxChange = (menuId, colIndex) => {
    setSelected((prev) => {
      const updated = { ...prev };
      updated[menuId] = updated[menuId] || new Array(8).fill(false);
      updated[menuId][colIndex] = !updated[menuId][colIndex];

      let parentMenu = menuData.find((menu) => menu.id === menuId);
      if (parentMenu) {
        parentMenu.subMenus.forEach((submenu) => {
          updated[submenu.id] = updated[submenu.id] || new Array(8).fill(false);
          updated[submenu.id][colIndex] = updated[menuId][colIndex];
        });
      } else {
        parentMenu = menuData.find((menu) =>
          menu.subMenus.some((submenu) => submenu.id === menuId)
        );
        if (parentMenu) {
          updated[parentMenu.id] = updated[parentMenu.id] || new Array(8).fill(false);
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

  const handleSubmit = async (data) => {
    try {
      const permission = [];
      menuData.forEach((menu) => {
        const apiLimit = getValues(`apiLimit_${menu.id}`);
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

      await axiosInstance.patch(endpoints.role.UpdateRole.replace(":id", id), finalData);
      setSuccessMsg("Role updated successfully!");
      // toast.success("Role updated successfully!");
      // navigate(paths.dashboard.role);
      navigate(paths.dashboard.role, {
        state: { successMsg: "Menu added successfully!" },
      });
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to update role";
      setErrorMsg(errorMessage);
      toast.error(errorMessage);
      setTimeout(() => setErrorMsg(""), 10000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <Box sx={{ marginLeft: { xs: -2, md: -3 }, marginRight: { xs: -2, md: -3 } }}>
        <CustomBreadcrumbs
          heading="Edit Role"
          links={[
            { name: "Dashboard", href: paths.dashboard.root },
            { name: "Role", href: paths.dashboard.role },
            { name: "Edit Role" },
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
                      {...methods.register("portal_id")}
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
                    <Checkbox checked={selectAll} onChange={handleSelectAll} />
                    <Typography variant="body1">Select All Permissions</Typography>
                  </Box>

                  <RolePermissionTable
                    selected={selected}
                    handleCheckboxChange={handleCheckboxChange}
                    handleColumnCheckboxChange={handleColumnCheckboxChange}
                    menuData={menuData}
                    control={control}
                  />
                </Box>

                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 4 }}>
                  <LoadingButton variant="contained" type="submit" loading={loading}>
                    Update Role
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