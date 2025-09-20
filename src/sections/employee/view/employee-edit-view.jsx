import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// Validation Schemas
const BasicProfileSchema = zod.object({
  name: zod.string().min(1, { message: 'Please enter the full name!' }),
  employee_code: zod.string().min(1, { message: 'Please enter the employee code!' }),
  email: zod
    .string()
    .nonempty({ message: 'Please enter the email id!' })
    .email({ message: 'Invalid email address!' }),
  mobile_number: zod
    .string()
    .nonempty({ message: 'Please enter the mobile number!' })
    .min(10, { message: 'Mobile number must be at least 10 digits!' })
    .max(10, { message: 'Mobile number must be at most 10 digits!' }),
  dob: zod
    .string()
    .nonempty({ message: 'Please enter the Date of Birth!' })
    .refine((val) => {
      const selectedDate = new Date(val);
      return selectedDate <= new Date();
    }, { message: 'Date of Birth cannot be in the future!' }),
  gender: zod.enum(['Male', 'Female', 'Other'], { message: 'Gender must be one of: Male, Female, or Other' }),
});

const AddressSchema = zod.object({
  state: zod.string().min(1, { message: 'State is required!' }),
  district: zod.string().min(1, { message: 'District is required!' }),
  city: zod.string().min(1, { message: 'City is required!' }),
  address: zod.string().min(1, { message: 'Address is required!' }),
  pincode: zod
    .string()
    .nonempty({ message: 'Please enter the Pin code!' })
    .min(6, { message: 'Pin code must be at least 6 digits!' })
    .max(6, { message: 'Pin code must be at most 6 digits!' }),
});

const BankSchema = zod.object({
  bank_name: zod.string().min(1, { message: 'Bank name is required!' }),
  branch_name: zod.string().min(1, { message: 'Branch name is required!' }),
  ifsc_code: zod.string().min(1, { message: 'IFSC code is required!' }),
  account_number: zod.string().min(1, { message: 'Account Number is required!' }),
});

const NomineeSchema = zod.object({
  nominee_name: zod.string().min(1, { message: 'Nominee Name is required!' }),
  nominee_relation: zod.string().min(1, { message: 'Relation is required!' }),
  nominee_email: zod
    .string()
    .nonempty({ message: 'Please enter the email address!' })
    .email({ message: 'Invalid email address!' }),
  nominee_mobile: zod
    .string()
    .nonempty({ message: 'Please enter the mobile number!' })
    .min(10, { message: 'Mobile number must be at least 10 digits!' })
    .max(10, { message: 'Mobile number must be at most 10 digits!' }),
  nominee_address: zod.string().min(1, { message: 'Address is required!' }),
});

export function EmployeeEditView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([false, false, false, false]);
  const [formData, setFormData] = useState({
    name: '',
    employee_code: '',
    email: '',
    mobile_number: '',
    dob: '',
    gender: '',
    state: '',
    district: '',
    city: '',
    address: '',
    pincode: '',
    bank_name: '',
    branch_name: '',
    account_number: '',
    ifsc_code: '',
    nominee_name: '',
    nominee_relation: '',
    nominee_email: '',
    nominee_mobile: '',
    nominee_address: '',
    employee_id: id,
  });
  const [isLoading, setIsLoading] = useState(false);

  // Fetch data for the active tab
  const fetchDataForStep = useCallback(async (currentStep) => {
    setIsLoading(true);
    try {
      let response;
      switch (currentStep) {
        case 0:
          response = await axiosInstance.get(endpoints.employee.getbasicDetailsById(id));
          console.log('API Response basic profile:', response.data.data);
          setFormData((prev) => ({
            ...prev,
            name: response.data.data?.name || response.data.name || '',
            employee_code: response.data.data?.employee_code || response.data.employee_code || '',
            email: response.data.data?.email || response.data.email || '',
            mobile_number: response.data.data?.mobile_number || response.data.mobile_number || '',
            dob: response.data.data?.dob || response.data.dob || '',
            gender: response.data.data?.gender || response.data.gender || '',
          }));
          break;
        case 1:
          response = await axiosInstance.get(endpoints.employee.getAddressDetailsById(id));
          console.log('API Response address details:', response.data.data);
          setFormData((prev) => ({
            ...prev,
            state: response.data.data?.state || response.data.state || '',
            district: response.data.data?.district || response.data.district || '',
            city: response.data.data?.city || response.data.city || '',
            address: response.data.data?.address || response.data.address || '',
            pincode: response.data.data?.pincode || response.data.pincode || '',
          }));
          break;
        case 2:
          response = await axiosInstance.get(endpoints.employee.getBankDetailsById(id));
          console.log('API Response Bank details:', response.data.data);
          setFormData((prev) => ({
            ...prev,
            bank_name: response.data.data?.bank_name || response.data.bank_name || '',
            branch_name: response.data.data?.branch_name || response.data.branch_name || '',
            account_number: response.data.data?.account_number || response.data.account_number || '',
            ifsc_code: response.data.data?.ifsc_code || response.data.ifsc_code || '',
          }));
          break;
        case 3:
          response = await axiosInstance.get(endpoints.employee.getNomineeDetailsById(id));
          console.log('API Response Nominee details:', response.data.data);
          setFormData((prev) => ({
            ...prev,
            nominee_name: response.data.data?.nominee_name || response.data.nominee_name || '',
            nominee_relation: response.data.data?.nominee_relation || response.data.nominee_relation || '',
            nominee_email: response.data.data?.nominee_email || response.data.nominee_email || '',
            nominee_mobile: response.data.data?.nominee_mobile || response.data.nominee_mobile || '',
            nominee_address: response.data.data?.nominee_address || response.data.nominee_address || '',
          }));
          break;
        default:
          break;
      }
    } catch (err) {
      console.error(`Fetch error for step ${currentStep}:`, err);
      toast.error(`Failed to load data for step ${currentStep + 1}.`);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Fetch data when step changes or on initial mount
  useEffect(() => {
    fetchDataForStep(step);
  }, [step, fetchDataForStep]);

  const handleNext = async (data) => {
    console.log(`🟢 Step: ${step}, Submitted Data:`, data);
    const updatedFormData = { ...formData, ...data, employee_id: id };

    try {
      const apiEndpoints = [
        endpoints.employee.updateBasicDetails.replace(':id', id),
        endpoints.employee.updateAddressDetails.replace(':id', id),
        endpoints.employee.updateBankDetails.replace(':id', id),
        endpoints.employee.updateNomineeDetails.replace(':id', id),
      ];

      const headers = { 'Content-Type': 'application/json' };

      const response = await axiosInstance.patch(apiEndpoints[step], updatedFormData, { headers });

      if (response.status === 200 || response.status === 201) {
        // Update local formData
        setFormData(updatedFormData);

        if (step === 3) {
          toast.success('Employee updated successfully!');
          navigate('/dashboard/employee/list');
          return;
        }

        setStep((prevStep) => prevStep + 1);
        setCompletedSteps((prev) => {
          const newCompleted = [...prev];
          newCompleted[step] = true;
          return newCompleted;
        });

        toast.success(`Step ${step + 1} updated successfully!`);
      } else {
        toast.error('Failed to update data. Please try again.');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.errors
        ? Object.entries(error.response.data.errors)
            .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
            .join('; ')
        : error.response?.data?.error || error.response?.data?.message || 'An unexpected error occurred.';
      toast.error(errorMessage);
    }
  };

  const handlePrevious = () => setStep((prev) => prev - 1);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit Employee"
        links={[
          { name: 'Dashboard', href: '/dashboard' },
          { name: 'Employee', href: '/dashboard/employee/list' },
          { name: 'Edit Employee' },
        ]}
      />
      <Card sx={{ mt: 1 }}>
        <Divider />
        <Tabs value={step} variant="fullWidth">
          {['Basic Profile', 'Address', 'Bank Details', 'Nominee Details'].map((label, index) => (
            <Tab
              key={index}
              label={label}
              sx={{
                backgroundColor: completedSteps[index] ? '#4ac75f' : 'inherit',
                color: completedSteps[index] ? '#fff' : 'inherit',
              }}
            />
          ))}
        </Tabs>
        <Box sx={{ p: 3 }}>
          {isLoading ? (
            <Typography align="center">Loading...</Typography>
          ) : (
            <>
              {step === 0 && <BasicProfileForm onNext={handleNext} formData={formData} />}
              {step === 1 && <AddressForm onNext={handleNext} onPrevious={handlePrevious} formData={formData} />}
              {step === 2 && <BankDetailsForm onNext={handleNext} onPrevious={handlePrevious} formData={formData} />}
              {step === 3 && <NomineeForm onNext={handleNext} onPrevious={handlePrevious} formData={formData} />}
            </>
          )}
        </Box>
      </Card>
    </DashboardContent>
  );
}

// Basic Profile Form
function BasicProfileForm({ onNext, formData }) {
  const methods = useForm({
    resolver: zodResolver(BasicProfileSchema),
    defaultValues: {
      name: formData.name || '',
      employee_code: formData.employee_code || '',
      email: formData.email || '',
      mobile_number: formData.mobile_number || '',
      dob: formData.dob || '',
      gender: formData.gender || '',
    },
  });

  // Reset form when formData changes
  useEffect(() => {
    methods.reset({
      name: formData.name || '',
      employee_code: formData.employee_code || '',
      email: formData.email || '',
      mobile_number: formData.mobile_number || '',
      dob: formData.dob || '',
      gender: formData.gender || '',
    });
  }, [formData, methods]);

  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(onNext)}>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Field.Text name="employee_code" label="Employee Code" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text name="name" label="Full Name" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text name="email" label="Email" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text
            name="mobile_number"
            label="Mobile Number"
            inputProps={{
              maxLength: 10,
              onKeyPress: (event) => {
                const charCode = event.which || event.keyCode;
                if (charCode < 48 || charCode > 57) {
                  event.preventDefault();
                }
              },
            }}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            name="dob"
            label="Date of Birth"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            error={!!methods.formState.errors.dob}
            helperText={methods.formState.errors.dob?.message}
            {...methods.register('dob')}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="Gender"
            fullWidth
            value={methods.watch('gender') || ''}
            onChange={(e) => methods.setValue('gender', e.target.value)}
            error={!!methods.formState.errors.gender}
            helperText={methods.formState.errors.gender?.message}
          >
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton type="submit" variant="contained">
          Save & Next
        </LoadingButton>
      </Box>
    </Form>
  );
}

// Address Form
function AddressForm({ onNext, onPrevious, formData }) {
  const methods = useForm({
    resolver: zodResolver(AddressSchema),
    defaultValues: {
      state: formData.state || '',
      district: formData.district || '',
      city: formData.city || '',
      address: formData.address || '',
      pincode: formData.pincode || '',
    },
  });

  // Reset form when formData changes
  useEffect(() => {
    methods.reset({
      state: formData.state || '',
      district: formData.district || '',
      city: formData.city || '',
      address: formData.address || '',
      pincode: formData.pincode || '',
    });
  }, [formData, methods]);

  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(onNext)}>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <TextField
            select
            label="State"
            fullWidth
            value={methods.watch('state') || ''}
            onChange={(e) => methods.setValue('state', e.target.value)}
            error={!!methods.formState.errors.state}
            helperText={methods.formState.errors.state?.message}
          >
            <MenuItem value="Maharashtra">Maharashtra</MenuItem>
            <MenuItem value="Delhi">Delhi</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="District"
            fullWidth
            value={methods.watch('district') || ''}
            onChange={(e) => methods.setValue('district', e.target.value)}
            error={!!methods.formState.errors.district}
            helperText={methods.formState.errors.district?.message}
          >
            <MenuItem value="District 1">District 1</MenuItem>
            <MenuItem value="District 2">District 2</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="City"
            fullWidth
            value={methods.watch('city') || ''}
            onChange={(e) => methods.setValue('city', e.target.value)}
            error={!!methods.formState.errors.city}
            helperText={methods.formState.errors.city?.message}
          >
            <MenuItem value="Nagpur">Nagpur</MenuItem>
            <MenuItem value="Mumbai">Mumbai</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            label="Pincode"
            fullWidth
            error={!!methods.formState.errors.pincode}
            helperText={methods.formState.errors.pincode?.message}
            {...methods.register('pincode')}
            inputProps={{
              maxLength: 6,
              onKeyPress: (event) => {
                const charCode = event.which || event.keyCode;
                if (charCode < 48 || charCode > 57) {
                  event.preventDefault();
                }
              },
            }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Full Address"
            fullWidth
            multiline
            rows={2}
            error={!!methods.formState.errors.address}
            helperText={methods.formState.errors.address?.message}
            {...methods.register('address')}
          />
        </Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton onClick={onPrevious} variant="outlined" sx={{ mr: 2 }}>
          Previous
        </LoadingButton>
        <LoadingButton type="submit" variant="contained">
          Save & Next
        </LoadingButton>
      </Box>
    </Form>
  );
}

// Bank Details Form
function BankDetailsForm({ onNext, onPrevious, formData }) {
  const methods = useForm({
    resolver: zodResolver(BankSchema),
    defaultValues: {
      bank_name: formData.bank_name || '',
      branch_name: formData.branch_name || '',
      account_number: formData.account_number || '',
      ifsc_code: formData.ifsc_code || '',
    },
  });

  // Reset form when formData changes
  useEffect(() => {
    methods.reset({
      bank_name: formData.bank_name || '',
      branch_name: formData.branch_name || '',
      account_number: formData.account_number || '',
      ifsc_code: formData.ifsc_code || '',
    });
  }, [formData, methods]);

  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(onNext)}>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Field.Text name="bank_name" label="Bank Name" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text name="branch_name" label="Branch Name" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text name="account_number" label="Account Number" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text name="ifsc_code" label="IFSC Code" />
        </Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton onClick={onPrevious} variant="outlined" sx={{ mr: 2 }}>
          Previous
        </LoadingButton>
        <LoadingButton type="submit" variant="contained">
          Save & Next
        </LoadingButton>
      </Box>
    </Form>
  );
}

// Nominee Form
function NomineeForm({ onNext, onPrevious, formData }) {
  const methods = useForm({
    resolver: zodResolver(NomineeSchema),
    defaultValues: {
      nominee_name: formData.nominee_name || '',
      nominee_relation: formData.nominee_relation || '',
      nominee_mobile: formData.nominee_mobile || '',
      nominee_email: formData.nominee_email || '',
      nominee_address: formData.nominee_address || '',
    },
  });

  // Reset form when formData changes
  useEffect(() => {
    methods.reset({
      nominee_name: formData.nominee_name || '',
      nominee_relation: formData.nominee_relation || '',
      nominee_mobile: formData.nominee_mobile || '',
      nominee_email: formData.nominee_email || '',
      nominee_address: formData.nominee_address || '',
    });
  }, [formData, methods]);

  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(onNext)}>
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Field.Text name="nominee_name" label="Nominee Name" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text name="nominee_relation" label="Relation" />
        </Grid>
        <Grid item xs={6}>
          <Field.Text
            name="nominee_mobile"
            label="Mobile Number"
            inputProps={{
              maxLength: 10,
              inputMode: 'numeric',
              onKeyPress: (event) => {
                const charCode = event.which || event.keyCode; // Single declaration
                if (charCode < 48 || charCode > 57) {
                  event.preventDefault();
                }
              },
            }}
          />
        </Grid>
        <Grid item xs={6}>
          <Field.Text name="nominee_email" label="Email" />
        </Grid>
        <Grid item xs={12}>
          <Field.Text name="nominee_address" label="Address" multiline rows={2} />
        </Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton onClick={onPrevious} variant="outlined" sx={{ mr: 2 }}>
          Previous
        </LoadingButton>
        <LoadingButton type="submit" variant="contained">
          Submit
        </LoadingButton>
      </Box>
    </Form>
  );
}