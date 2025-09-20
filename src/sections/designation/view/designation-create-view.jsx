import { z as zod } from 'zod';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import LoadingButton from '@mui/lab/LoadingButton';
import { Radio, FormLabel, RadioGroup, FormControl, FormHelperText, FormControlLabel } from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export function DesignationCreateView() {
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [parentDesignationOptions, setParentDesignationOptions] = useState([]);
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
    designation_priority: zod
      .string()
      .min(1, { message: 'Designation Priority is required!' })
      .refine((value) => ["1", "2", "3"].includes(value), {
        message: 'Invalid priority value!',
      }),
  });

  const methods = useForm({
    resolver: zodResolver(DesignationSchema),
    defaultValues: {
      designation_name: '',
      designation_code: '',
      department_id: 0,
      parent_designation_id: 0,
      designation_priority: '',
    },
  });

  useEffect(() => {
    const fetchDepartment = async () => {
      try {
        const response = await axiosInstance.get(endpoints.department.GetAllDepartment);
        console.log("Fetched Department:", response.data);
        const departments = response.data.results;
        if (Array.isArray(departments)) {
          const formattedDepartments = departments.map((department) => ({
            label: department.department_name,
            value: department.id,
          }));
          setDepartmentOptions(formattedDepartments);
        } else {
          setErrorMsg("Unexpected response format: department data is not an array");
        }
      } catch (error) {
        setErrorMsg("Failed to fetch departments");
        console.error("Error fetching departments:", error);
      }
    };

    const fetchDesignation = async () => {
      try {
        const response = await axiosInstance.get(endpoints.designation.GetParentDesignation);
        console.log("Fetched Designation:", response.data);
        const designations = response.data.data;
        if (Array.isArray(designations)) {
          const formattedDesignations = [
            { label: "No Parent Designation", value: 0 },
            ...designations.map((designation) => ({
              label: designation.designation_name,
              value: designation.id,
            })),
          ];
          setParentDesignationOptions(formattedDesignations);
        } else {
          setErrorMsg("Unexpected response format: designation data is not an array");
        }
      } catch (error) {
        setErrorMsg("Failed to fetch designations");
        console.error("Error fetching designations:", error);
      }
    };

    fetchDepartment();
    fetchDesignation();
  }, []);

  const handleSubmit = async (data) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const payload = {
        department_id: Number(data.department_id),
        parent_designation_id: Number(data.parent_designation_id) || 0,
        designation_name: data.designation_name,
        designation_code: data.designation_code,
        designation_priority: Number(data.designation_priority),
      };
      console.log("Generated JSON:", payload);
      const res = await axiosInstance.post(endpoints.designation.AddDesignation, payload);
      setSuccessMsg("Designation added successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
      navigate(paths.dashboard.designation, {
        state: { successMsg: "Designation added successfully!", isMenuCreated: true },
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
        heading="Add Designation"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Designation', href: paths.dashboard.designation_new },
          { name: 'New Designation' },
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
                  <Controller
                    name="department_id"
                    control={methods.control}
                    render={({ field, fieldState: { error } }) => (
                      <Autocomplete
                        {...field}
                        options={departmentOptions}
                        getOptionLabel={(option) => (typeof option === 'string' || typeof option === 'number' ? option.toString() : option.label)}
                        isOptionEqualToValue={(option, value) => option.value === (typeof value === 'number' ? value : Number(value))}
                        onChange={(event, newValue) => {
                          const value = newValue ? newValue.value : 0;
                          field.onChange(value);
                          console.log('Selected department_id:', value);
                        }}
                        value={departmentOptions.find((option) => option.value === field.value) || null}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Department Name *"
                            error={!!error}
                            helperText={error?.message}
                            fullWidth
                          />
                        )}
                        noOptionsText="No departments available"
                      />
                    )}
                  />
                </Grid>
                <Grid xs={12} sm={6}>
                  <Controller
                    name="parent_designation_id"
                    control={methods.control}
                    render={({ field, fieldState: { error } }) => (
                      <Autocomplete
                        {...field}
                        options={parentDesignationOptions}
                        getOptionLabel={(option) => (typeof option === 'string' || typeof option === 'number' ? option.toString() : option.label)}
                        isOptionEqualToValue={(option, value) => option.value === (typeof value === 'number' ? value : Number(value))}
                        onChange={(event, newValue) => {
                          const value = newValue ? newValue.value : 0;
                          field.onChange(value);
                          console.log('Selected parent_designation_id:', value);
                        }}
                        value={parentDesignationOptions.find((option) => option.value === field.value) || null}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Parent Designation"
                            error={!!error}
                            helperText={error?.message}
                            fullWidth
                          />
                        )}
                        noOptionsText="No designations available"
                      />
                    )}
                  />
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
                <LoadingButton variant="contained" type="submit" loading={loading}>
                  Create Designation
                </LoadingButton>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Form>
    </DashboardContent>
  );
}