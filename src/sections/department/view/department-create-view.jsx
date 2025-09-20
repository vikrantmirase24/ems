import { z as zod } from 'zod';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '@mui/material/Button';
import LoadingButton from '@mui/lab/LoadingButton';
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
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

const STORAGE_KEY = 'your_storage_key';

export function DepartmentCreateView() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();
  const router = useRouter();
  const DepartmentSchema = zod.object({
    department_name: zod.string().min(1, { message: 'Department Name is required!' }),
    department_email: zod
      .string()
      .nonempty({ message: 'Please enter the email address!' })
      .email({ message: 'Invalid email address!' }),
    hide_from_client: zod.enum(['0', '1']).default('1'),
  });

  const methods = useForm({
    resolver: zodResolver(DepartmentSchema),
    defaultValues: {
      department_name: '',
      department_email: '',
      hide_from_client: '1',
    },
  });

  const handleSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const payload = {
        department_name: data.department_name.trim(),
        department_email: data.department_email,
        hide_from_client: Number(data.hide_from_client),
      };

      await axiosInstance.post(endpoints.department.AddDepartment, payload);
      setSuccessMsg('Department added successfully!');

      setTimeout(() => setSuccessMsg(''), 3000);

      navigate(paths.dashboard.department, {
        state: { successMsg: 'Department added successfully!' }, // Passing success message
      });

      methods.reset();
    } catch (error) {
      setErrorMsg(error.message);
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Add Department"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Department', href: paths.dashboard.department },
          { name: 'New department' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card sx={{ p: 3 }}>
            {errorMsg && <Alert severity="error" sx={{ mb: 3 }}>{errorMsg}</Alert>}
            {successMsg && <Alert severity="success" sx={{ mb: 3 }}>{successMsg}</Alert>}

            <Form methods={methods} onSubmit={methods.handleSubmit(handleSubmit)}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Field.Text name="department_name" label="Department Name *" />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Text name="department_email" label="Department Email *" />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl component="fieldset" fullWidth>
                    <FormLabel component="legend">Hide From Client</FormLabel>
                    <RadioGroup
                      row
                      value={methods.watch('hide_from_client') || '1'}
                      onChange={(e) => methods.setValue('hide_from_client', e.target.value)}
                    >
                      <FormControlLabel value="1" control={<Radio />} label="Yes" />
                      <FormControlLabel value="0" control={<Radio />} label="No" />
                    </RadioGroup>
                  </FormControl>
                </Grid>
              </Grid>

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
                  Create Department
                </LoadingButton>
              </Stack>
            </Form>
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );

}
