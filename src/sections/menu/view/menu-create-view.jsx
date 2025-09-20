import { z as zod } from "zod";
import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";

import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Unstable_Grid2";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import LoadingButton from "@mui/lab/LoadingButton";

import { paths } from "src/routes/paths";

import axiosInstance, { endpoints } from "src/utils/axios";

import { DashboardContent } from "src/layouts/dashboard";

import { Form, Field } from "src/components/hook-form";
import { CustomBreadcrumbs } from "src/components/custom-breadcrumbs";

export function MenuCreateView() {
  const [portal_id, setPortalId] = useState("");
  const [portalOptions, setPortalOptions] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [parentMenuOptions, setParentMenuOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const MenuSchema = zod.object({
    portal_id: zod.string().min(1, { message: "Portal Name is required!" }),
    menu_name: zod.string().min(1, { message: "Menu Name is required!" }),
    menu_code: zod.string().min(1, { message: "Menu Code is required!" }),
    menu_order_no: zod.preprocess(
      (val) => (typeof val === "string" ? Number(val) : val),
      zod.number().min(1, { message: "Order No. is required!" })
    ),
    menu_id: zod.preprocess(
      (val) => (typeof val === "string" ? Number(val) : val),
      zod.number().min(0, { message: "Menu is required!" })
    ),
  });

  const methods = useForm({
    resolver: zodResolver(MenuSchema),
    defaultValues: {
      portal_id: "",
      menu_name: "",
      menu_code: "",
      menu_id: 0, // Default to 0 for "No parent menu"
      menu_order_no: "",
    },
  });

  const fetchMenus = async (portalId) => {
    console.log("Fetching menus for portal ID:", portalId);
    if (!portalId) {
      setParentMenuOptions([]);
      return;
    }
    try {
      const response = await axiosInstance.get(endpoints.menu.GetParentMenu, {
        params: { portal_id: portalId },
      });
      console.log("Menus Response Data:", response.data);

      const menus = response.data.data;
      console.log("Fetched menus:", menus);

      if (Array.isArray(menus)) {
        const formattedMenus = [
          { label: "No Parent Menu", value: 0 }, 
          ...menus.map((menu) => ({
            label: menu.menu_name,
            value: menu.id,
          })),
        ];
        setParentMenuOptions(formattedMenus);
        setErrorMsg("");
      } else {
        setParentMenuOptions([{ label: "No Parent Menu", value: 0 }]);
        setErrorMsg("Unexpected response format: menu data is not an array.");
      }
    } catch (error) {
      setParentMenuOptions([{ label: "No Parent Menu", value: 0 }]);
      setErrorMsg("Failed to fetch menus");
      console.error("Error fetching menus:", error);
    }
  };

  const handlePortalChange = (e) => {
    const { value } = e.target;
    setPortalId(value);
    methods.setValue("portal_id", String(value));
    methods.setValue("menu_id", 0); // Reset to "No Parent Menu"
    methods.clearErrors(["portal_id", "menu_id"]);
    fetchMenus(value);
  };

  useEffect(() => {
    const fetchPortals = async () => {
      try {
        const response = await axiosInstance.get(endpoints.portal.GetAllPortal);
        const portals = response.data.results;

        if (Array.isArray(portals)) {
          const formattedPortals = portals.map((portal) => ({
            label: portal.portal_name,
            value: portal.id,
          }));
          setPortalOptions(formattedPortals);
        } else {
          setErrorMsg("Unexpected response format: portal data is not an array");
        }
      } catch (error) {
        setErrorMsg("Failed to fetch portals");
        console.error("Error fetching portals:", error);
      }
    };
    fetchPortals();
  }, []);

  const handleSubmit = async (data) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const payload = {
        portal_id: Number(data.portal_id),
        menu_id: Number(data.menu_id),
        menu_name: data.menu_name,
        menu_code: data.menu_code,
        menu_order_no: data.menu_order_no,
      };
      console.log("Payload for menu creation:", payload);
      const res = await axiosInstance.post(endpoints.menu.AddMenu, payload);
      navigate(paths.dashboard.menu, {
        state: { successMsg: "Menu added successfully!" },
      });
      methods.reset();
    } catch (error) {
      setErrorMsg(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Add Menu"
        links={[
          { name: "Dashboard", href: paths.dashboard.root },
          { name: "Menu", href: paths.dashboard.menu },
          { name: "New Menu" },
        ]}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(handleSubmit)}>
        <Grid container spacing={6}>
          <Grid xs={12} md={12} lg={12}>
            <Card sx={{ p: 3 }}>
              {!!errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}
              {!!successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>}
              <Grid container spacing={3}>
                <Grid xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Portal Name *"
                    error={!!methods.formState.errors.portal_id}
                    helperText={methods.formState.errors.portal_id?.message}
                    {...methods.register("portal_id")}
                    value={portal_id}
                    onChange={handlePortalChange}
                    onBlur={() => methods.trigger("portal_id")}
                  >
                    <MenuItem value="">Select Portal</MenuItem>
                    {portalOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid xs={12} sm={6}>
                  <Controller
                    name="menu_id"
                    control={methods.control}
                    render={({ field, fieldState: { error } }) => (
                      <Autocomplete
                        {...field}
                        options={parentMenuOptions}
                        getOptionLabel={(option) => (typeof option === 'string' || typeof option === 'number' ? option.toString() : option.label)}
                        isOptionEqualToValue={(option, value) => option.value === (typeof value === 'number' ? value : Number(value))}
                        onChange={(event, newValue) => {
                          const value = newValue ? newValue.value : 0;
                          field.onChange(value);
                          console.log('Selected menu_id:', value);
                        }}
                        value={parentMenuOptions.find((option) => option.value === field.value) || null}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Parent Menu *"
                            error={!!error}
                            helperText={error?.message}
                            fullWidth
                            disabled={!portal_id}
                          />
                        )}
                        noOptionsText="No menus available"
                      />
                    )}
                  />
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text name="menu_name" label="Menu Name *" />
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text name="menu_code" label="Menu Code *" />
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text name="menu_order_no" label="Order Number *" inputProps={{ type: "number" }} />
                </Grid>
              </Grid>
              <Stack alignItems="flex-end" sx={{ mt: 3 }}>
                <LoadingButton variant="contained" type="submit" loading={loading}>
                  Create Menu
                </LoadingButton>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Form>
    </DashboardContent>
  );
}