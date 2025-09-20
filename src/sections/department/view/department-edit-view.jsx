import { z as zod } from "zod";
import { useForm } from "react-hook-form";
import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams,useNavigate } from "react-router-dom";

import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import LoadingButton from "@mui/lab/LoadingButton";
import {
  Card,
  Grid,
  Radio,
  Alert,
  Stack,
  FormLabel,
  RadioGroup,
  FormControl,
  FormControlLabel,
} from "@mui/material";

import { paths } from "src/routes/paths";
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import axiosInstance, { endpoints } from "src/utils/axios";

import { DashboardContent } from "src/layouts/dashboard";

import { Form } from "src/components/hook-form";
import { CustomBreadcrumbs } from "src/components/custom-breadcrumbs";

export function DepartmentEditView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const router = useRouter();
  // Validation Schema using Zod
  const DepartmentSchema = zod.object({
    department_name: zod.string().min(1, { message: "Department Name is required!" }),
    department_email: zod
      .string()
      .nonempty({ message: "Please enter the email address!" })
      .email({ message: "Invalid email address!" }),
    hide_from_client: zod.enum(["false", "true"]).default("true"),
  });

  // React Hook Form setup
  const methods = useForm({
    resolver: zodResolver(DepartmentSchema),
    defaultValues: {
      department_name: "",
      department_email: "",
      hide_from_client: "true",
    },
  });

  // Fetch department details on component mount
  useEffect(() => {
    if (!id) {
      setErrorMsg("Invalid department ID.");
      return;
    }

    const fetchDepartmentDetails = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(endpoints.department.GetDepartmentById(id));
        const data = response.data.data || response.data;
        
        // Reset the form with fetched values
        methods.reset({
          department_name: data.department_name,
          department_email: data.department_email,
          hide_from_client: String(data.hide_from_client), // Ensure string format
        });
      } catch (error) {
        setErrorMsg("Failed to fetch department details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDepartmentDetails();
  }, [id, methods]);

  // Handle form submission
  const handleSubmit = async (data) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const payload = {
        department_name: data.department_name,
        department_email: data.department_email,
        hide_from_client: data.hide_from_client === "true", // Convert string to boolean if needed
      };

      // Send PATCH request to update department
      await axiosInstance.patch(`${endpoints.department.UpdateDepartment.replace(":id", id)}`, payload);
      console.log("Updating department at:", `${endpoints.department.UpdateDepartment.replace(":id", id)}`);

      setSuccessMsg("Department updated successfully!");
      setTimeout(() => navigate(paths.dashboard.department), 2000);
      methods.reset();
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "Failed to update department.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit Department"
        links={[
          { name: "Dashboard", href: paths.dashboard.root },
          { name: "Department", href: paths.dashboard.department },
          { name: "Edit Department" },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Form methods={methods} onSubmit={methods.handleSubmit(handleSubmit)}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <Card sx={{ p: 3 }}>
              {errorMsg && <Alert severity="error">{errorMsg}</Alert>}
              {successMsg && <Alert severity="success">{successMsg}</Alert>}

              <Grid container spacing={2}>
                {/* Department Name */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Department Name"
                    {...methods.register("department_name")}
                    InputLabelProps={{ shrink: !!methods.watch("department_name") }} // Move label up if value is present
                  />
                </Grid>

                {/* Department Email */}
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Department Email"
                    {...methods.register("department_email")}
                    InputLabelProps={{ shrink: !!methods.watch("department_email") }} // Move label up if value is present
                  />
                </Grid>

                {/* Hide from Client - Fixed */}
                <Grid item xs={12} sm={4}>
                  <FormControl component="fieldset" fullWidth>
                    <FormLabel component="legend">Hide From Client</FormLabel>
                    <RadioGroup
                      row
                      value={methods.watch("hide_from_client")} // Watch for changes
                      onChange={(e) => methods.setValue("hide_from_client", e.target.value)} // Manually set value
                    >
                      <FormControlLabel value="true" control={<Radio />} label="Yes" />
                      <FormControlLabel value="false" control={<Radio />} label="No" />
                    </RadioGroup>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Submit Button */}
              <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ mt: 3 }} spacing={1}>
                <Button
                  component={RouterLink}
                  variant="contained"
                  color="inherit"
                  href={paths.dashboard.department}
                  sx={{ mr: 2 }}
                >
                  Cancel
                </Button>
                <LoadingButton variant="contained" type="submit" loading={loading}>
                  Update Department
                </LoadingButton>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Form>
    </DashboardContent>
  );
}
