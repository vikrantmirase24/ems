import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import React, { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams,useNavigate } from "react-router-dom";

// import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
// import { STORAGE_KEY } from 'src/auth/context/constant';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import { Radio, FormLabel, RadioGroup,FormControl,FormHelperText,   FormControlLabel } from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export function DesignationEditView() {
   const { id } = useParams();
  const [department_id, setPortalId] = useState("");
  const [menuId, setMenuId] = useState("");
    const [parentMenuOptions, setParentMenuOptions] = useState([]);
    const [portalOptions, setPortalOptions] = useState([]);
  
  const [parent_designation_id, setParentMenu] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [parentDesignationOptions, setparentDesignationOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const DesignationSchema = zod.object({
    department_id: zod.preprocess(
      (val) => (typeof val === "string" ? Number(val) : val),
      zod.number().min(1, { message: "Department is required!" })
    ),
    parent_designation_id: zod.preprocess(
      (val) => (typeof val === "string" ? Number(val) : val),
      zod.number().optional()
    ),
    designation_name: zod.string().min(1, { message: 'Designation Name is required!' }),
    designation_code: zod.string().min(1, { message: 'Designation Code is required!' }),
    designation_priority: zod.preprocess(
      (val) => (typeof val === "string" ? Number(val) : val), // Convert string to number
      zod.number().min(1).max(3, { message: 'Invalid priority value!' })
    ),
  });

  const methods = useForm({
    resolver: zodResolver(DesignationSchema),
    defaultValues: {
      designation_name: '',
      designation_code: '',
      department_id: '',
      parent_designation_id: '',
      designation_priority: '',
    },
  });

  useEffect(() => {
    if (!id) return;
    const fetchDesignationDetails = async () => {
      try {
        // const { data: designationData } = await axios.get(`${endpoints.designation.GetDepartmentById}/${id}`);
        const { data: designationIdData } = await axiosInstance.get(endpoints.designation.GetDesignationById(id));
        const menu = designationIdData.data;
        console.log("Fetched Designation:", menu);

        const { data: departmentsData } = await axiosInstance.get(endpoints.department.GetAllDepartment);
        // console.log("Fetched1 Departments:", departmentsData);
        if (Array.isArray(departmentsData.results)) {
          setPortalOptions(departmentsData.results.map(department => 
            ({ label: department.department_name,
               value: department.id 
              }))
            );
        } else {
          setErrorMsg("Unexpected response format: department data is not an array");
        }
        
        const { data: designationsData } = await axiosInstance.get(endpoints.designation.GetParentDesignation);
        console.log("Fetched2 Designations:", designationsData);
        if (Array.isArray(designationsData.data)) {
          setParentMenuOptions(designationsData.data.map(designation => 
            ({ label: designation.designation_name,
               value: designation.id 
              }))
            );
        } else {
          setErrorMsg("Unexpected response format: designation data is not an array");
        }
        
        if (menu) {
          methods.setValue("department_id", String(menu.department_id));
          methods.setValue("designation_name", menu.designation_name);
          methods.setValue("designation_code", menu.designation_code);
          methods.setValue("designation_priority", menu.designation_priority);
          methods.setValue("designation_id", String(menu.designation_id));
          setPortalId(String(menu.department_id));
          setParentMenu(String(menu.parent_designation_id));
          setMenuId(menu.id);
        } else {
          setErrorMsg("Designation not found");
        }
      } catch (error) {
        console.error("Error fetching designation details:", error);
        setErrorMsg("Failed to fetch designation details");
      }
    };
    fetchDesignationDetails();
  }, [id, methods]);

  const handleSubmit = async (data) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const payload = {
        department_id: Number(department_id),
        // parent_designation_id: data.parent_designation_id ? Number(data.parent_designation_id) : 0,
        menu_id: Number(data.parent_designation_id),
        designation_name: data.designation_name,
        designation_code: data.designation_code,
        designation_priority: data.designation_priority,

      };
      console.log("Generated JSON:", payload);
      const responseUpdate = await axiosInstance.patch(`${endpoints.designation.UpdateDesignation.replace(":id", id)}`, payload);
      console.log("Update response:", responseUpdate);
      setSuccessMsg("Designation update successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
      navigate(paths.dashboard.designation, {
        state: { successMsg: "Designation update successfully!", isMenuCreated: true },
      });
      methods.reset();
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit Designation"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Designation', href: paths.dashboard.designation_edit },
          { name: 'Edit Designation' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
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
                    label="Department Name"
                    error={!!methods.formState.errors.department_id}
                    helperText={methods.formState.errors.department_id?.message}
                    {...methods.register("department_id")}
                    value={department_id}
                    onChange={(e) => {
                      const {value} = e.target;
                      setPortalId(value);
                      methods.setValue("department_id", String(value)); // Ensure it's set as a string in the form field
                      methods.clearErrors("department_id"); // Clear any previous validation errors
                    }}
                    onBlur={() => methods.trigger("department_id")}
                  >
                    <MenuItem value="">Select Department</MenuItem>
                    {portalOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Select Parent Designation"
                    error={!!methods.formState.errors.parent_designation_id}
                    helperText={methods.formState.errors.parent_designation_id?.message}
                    {...methods.register("parent_designation_id")}
                    value={parent_designation_id || ""}  // Ensure value is a string for empty state
                    onChange={(e) => {
                      const {value} = e.target;
                      setParentMenu(value);
                      methods.setValue("parent_designation_id", value); // Value will be processed in the schema
                      methods.clearErrors("parent_designation_id");
                    }}
                    onBlur={() => methods.trigger("parent_designation_id")}
                  >
                    <MenuItem value="0">Select Parent Designation</MenuItem>
                    {parentMenuOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text name="designation_name" label="Designation Name *" />
                </Grid>
                <Grid xs={12} sm={6}>
                  <Field.Text name="designation_code" label="Designation Code *" />
                </Grid>
                <Grid item xs={12} sm={3}>
                  <FormControl component="fieldset" error={!!methods.formState.errors.designation_priority}>
                    <FormLabel component="legend">
                      Priority Of Designation <span style={{ color: 'red' }}>*</span>
                    </FormLabel>
                    <RadioGroup
                      row
                      aria-label="designation_priority"
                      value={methods.watch("designation_priority") || ""}
                      onChange={(e) => {
                        methods.setValue("designation_priority", e.target.value || "");
                        methods.clearErrors("designation_priority");
                      }}
                    >
                      <FormControlLabel value="1" control={<Radio />} label="High" />
                      <FormControlLabel value="2" control={<Radio />} label="Medium" />
                      <FormControlLabel value="3" control={<Radio />} label="Low" />
                    </RadioGroup>
                    {methods.formState.errors.designation_priority && (
                      <FormHelperText sx={{ color: 'red' }}>
                        {methods.formState.errors.designation_priority.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                </Grid>
              </Grid>
              <Stack alignItems="flex-end" sx={{ mt: 3 }}>
                <LoadingButton variant="contained" type="submit">Update Designation</LoadingButton>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Form>
    </DashboardContent>
  );
  
}
