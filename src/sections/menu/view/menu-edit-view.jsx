import { z as zod } from "zod";
import { toast } from "sonner";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams,useNavigate } from "react-router-dom";

import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
// import TextField from "@mui/material/TextField";
import Alert from "@mui/material/Alert";
import MenuItem from "@mui/material/MenuItem";
import Grid from "@mui/material/Unstable_Grid2";
import LoadingButton from "@mui/lab/LoadingButton";

import { paths } from "src/routes/paths";

import axiosInstance, { endpoints } from "src/utils/axios";

import { DashboardContent } from "src/layouts/dashboard";

import { Form, Field } from "src/components/hook-form";
import { CustomBreadcrumbs } from "src/components/custom-breadcrumbs";

export function MenuEditView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [portalOptions, setPortalOptions] = React.useState([]);
  const [parentMenuOptions, setParentMenuOptions] = React.useState([]);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [successMsg, setSuccessMsg] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const MenuSchema = zod.object({
    portal_id: zod.string().min(1, { message: "Portal Name is required!" }),
    menu_name: zod.string().min(1, { message: "Menu Name is required!" }),
    menu_code: zod.string().min(1, { message: "Menu Code is required!" }),
    menu_order_no: zod
      .preprocess(
        (val) => (typeof val === "string" ? Number(val) : val),
        zod.number().min(1, { message: "Order No. is required!" })
      ),
    menu_id: zod
      .preprocess(
        (val) => (typeof val === "string" && val !== "0" ? Number(val) : 0),
        zod.number().min(0, { message: "Menu is required!" })
      ),
  });

  const methods = useForm({
    resolver: zodResolver(MenuSchema),
    defaultValues: {
      portal_id: "",
      menu_name: "",
      menu_code: "",
      menu_id: "0",
      menu_order_no: "",
    },
  });

  useEffect(() => {
    if (!id) {
      setErrorMsg("Invalid menu ID");
      return;
    }

    const fetchMenuDetails = async () => {
      try {
        // Fetch menu details
        const menuResponse = await axiosInstance.get(endpoints.menu.GetMenuById(id));
        console.log("Menu API Response:", menuResponse.data);
        const menu = menuResponse.data?.data;

        // Fetch portal options
        const portalsResponse = await axiosInstance.get(endpoints.portal.GetAllPortal);
        console.log("Portals API Response:", portalsResponse.data);
        if (Array.isArray(portalsResponse.data.results)) {
          setPortalOptions(
            portalsResponse.data.results.map((portal) => ({
              label: portal.portal_name,
              value: String(portal.id),
            }))
          );
        } else {
          throw new Error("Unexpected portal data format");
        }

        // Fetch parent menu options
        const menusResponse = await axiosInstance.get(endpoints.menu.GetParentMenu);
        console.log("Parent Menus API Response:", menusResponse.data);
        if (Array.isArray(menusResponse.data.data)) {
          setParentMenuOptions([
            { label: "No Parent", value: "0" },
            ...menusResponse.data.data.map((menuItem) => ({
              label: menuItem.menu_name,
              value: String(menuItem.id),
            })),
          ]);
        } else {
          throw new Error("Unexpected parent menu data format");
        }

        // Populate form with menu data
        if (menu) {
          methods.setValue("portal_id", String(menu.portal_id) || "");
          methods.setValue("menu_name", menu.menu_name || "");
          methods.setValue("menu_code", menu.menu_code || "");
          methods.setValue("menu_order_no", String(menu.menu_order_no) || "");
          methods.setValue("menu_id", String(menu.menu_id || "0"));
        } else {
          throw new Error("Menu data not found");
        }
      } catch (error) {
        console.error("Error fetching menu details:", error);
        setErrorMsg(error.message || "Failed to fetch menu details");
        toast.error(error.message || "Failed to fetch menu details");
      }
    };

    fetchMenuDetails();
  }, [id, methods]);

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
        menu_order_no: Number(data.menu_order_no),
      };
      console.log("Submitting payload:", payload);
      await axiosInstance.patch(`${endpoints.menu.UpdateMenu.replace(":id", id)}`, payload);
      setSuccessMsg("Menu1 updated successfully!");
      // toast.success("Menu2 updated successfully!");
      // setTimeout(() => {
      //   setSuccessMsg("");
        navigate(paths.dashboard.menu, {
          state: { successMsg: "Menu updated successfully!" },
        });
      // }, 2000);
      methods.reset();
    } catch (error) {
      console.error("Error updating menu:", error);
      setErrorMsg(error.message || "Failed to update menu");
      toast.error(error.message || "Failed to update menu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit Menu"
        links={[
          { name: "Dashboard", href: paths.dashboard.root },
          { name: "Menu", href: paths.dashboard.menu },
          { name: "Edit Menu" },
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
                  <Field.Select
                    name="portal_id"
                    label="Portal Name *"
                    helperText={methods.formState.errors.portal_id?.message}
                  >
                    <MenuItem value="">Select Portal</MenuItem>
                    {portalOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Field.Select>
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Select
                    name="menu_id"
                    label="Select Menu *"
                    helperText={methods.formState.errors.menu_id?.message}
                  >
                    {parentMenuOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Field.Select>
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text name="menu_name" label="Menu Name *" />
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text name="menu_code" label="Menu Code *" />
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text
                    name="menu_order_no"
                    label="Order Number *"
                    inputProps={{ type: "number" }}
                  />
                </Grid>
              </Grid>
              <Stack alignItems="flex-end" sx={{ mt: 3 }}>
                <LoadingButton variant="contained" type="submit" loading={loading}>
                  Update Menu
                </LoadingButton>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Form>
    </DashboardContent>
  );
}