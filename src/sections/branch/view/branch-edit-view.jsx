import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useNavigate } from 'react-router-dom';

import Button from "@mui/material/Button";
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';
import { Tab, Box, Tabs, Card, Grid, Divider } from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from "src/utils/axios";

import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9]{1}[A-Z]{1}[0-9]{1}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BasicDetailsSchema = zod.object({
  branch_name: zod.string().min(1, { message: 'Branch Name is required!' }),
  branch_id: zod.string().min(1, { message: 'Branch ID is required!' }),
  branch_code: zod.string().min(1, { message: 'Branch code is required!' }),
  email: zod
    .string()
    .nonempty({ message: 'Please enter the email address!' })
    .email({ message: 'Invalid email address!' }),
  mobile_number: zod
    .string()
    .nonempty({ message: 'Please enter the mobile number!' })
    .min(10, { message: 'Mobile number must be at least 10 digits!' })
    .max(10, { message: 'Mobile number must be at most 10 digits!' }),
  gstin: zod
    .string()
    .optional()
    .refine((val) => val === '' || gstinRegex.test(val), { message: 'Invalid GSTIN format' }),
  secondary_mobile_number: zod.string()
    .optional()
    .refine((val) => val === '' || /^[0-9]{10}$/.test(val), { message: 'Mobile number must be at most 10 digits!' }),
  secondary_email: zod
    .string()
    .optional()
    .refine((val) => val === '' || emailRegex.test(val), { message: 'Invalid email format!' }),
  agreement_limit: zod.string().min(1, { message: 'Agreement Limit is required!' }),
});
const AddressSchema = zod.object({
  state: zod.string().nonempty({ message: 'State is required!' }),
  district: zod.string().nonempty({ message: 'District is required!' }),
  city: zod.string().nonempty({ message: 'City is required!' }),
  address_1: zod.string().min(1, { message: 'Branch Office Address is required!' }),
  pin_code: zod.string().min(6, { message: 'Pincode must be 6 digits!' }),
  latitude: zod.string().min(1, { message: 'Latitude is required!' }),
  longitude: zod.string().min(1, { message: 'Longitude is required!' }),
  address_2: zod.string().optional(),
  range: zod.string().min(1, { message: 'Range is required!' }),
});
export function BranchEditView() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [basicData, setBasicData] = useState({
    branch_name: '',
    branch_id: '',
    branch_code: '',
    mobile_number: '',
    secondary_mobile_number: '',
    email: '',
    secondary_email: '',
    gstin: '',
    agreement_limit: '',
  });
  const [addressData, setAddressData] = useState({
    state: '',
    district: '',
    city: '',
    address_1: '',
    address_2: '',
    pin_code: '',
    longitude: '',
    latitude: '',
    range: '',
  });
  const fetchBranchData = async (branchId) => {
    try {
      const res = await axiosInstance.get(`/api/ems/branch/${branchId}`);
      console.log('Fetched branch data:', res.data);
      const {data} = res;
      setBasicData(data.data); 
      setAddressData(data.data); 
    } catch (error) {
      toast.error('Failed to fetch branch data.');
    }
  };
  useEffect(() => {
    if (id) {
      fetchBranchData(id);
    }
  }, [id]);
  const handleNext = (data) => {
    if (step === 0) {
      setBasicData(data);
      setStep((prev) => prev + 1);
    } else {
      const mergedData = { ...basicData, ...data };
      handleFinalSubmit(mergedData);
    }
  };
  const handlePrevious = (data) => {
    setAddressData(data);
    setStep((prev) => prev - 1);
  };
  const handleFinalSubmit = async (data) => {
    const mergedData = { ...basicData, ...data };
    console.log(mergedData)
    try {
      const res = await axiosInstance.patch(endpoints.branch.UpdateBranch(id), mergedData);
      // console.log('Update response:', res);
      if (res.status === 200) {
        toast.success('Branch updated successfully!');
        fetchBranchData(id);
        navigate(paths.dashboard.branch);
      }
    } catch (error) {
      console.error('Error updating branch:', error);
      toast.error('Failed to update branch.');
    }
  };
  return (
    <DashboardContent>
      <Box>
        <CustomBreadcrumbs
          heading="Edit Branch"
          links={[
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Branch', href: paths.dashboard.branch },
            { name: 'Edit Branch' },
          ]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />
        <Card sx={{ mt: 1 }} >
          <Divider />
          <Tabs value={step} variant="fullWidth">
            {['Basic Details', 'Address Details'].map((label, index) => (
              <Tab
                key={index}
                label={label}
              />
            ))}
          </Tabs>
          <Box sx={{ p: 3 }}>
            {step === 0 && <BasicDetailsForm onNext={handleNext} basicData={basicData} />}
            {step === 1 && <AddressForm onNext={handleFinalSubmit} onPrevious={handlePrevious} basicData={basicData} addressData={addressData} />}
          </Box>
        </Card>
      </Box>
    </DashboardContent>
  );
}
function BasicDetailsForm({ onNext, basicData }) {
  const methods = useForm({
    resolver: zodResolver(BasicDetailsSchema),
    defaultValues: basicData,
  });
  // UseEffect to reset form values when basicData changes
  useEffect(() => {
    methods.reset(basicData);
  }, [basicData, methods]);
  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(onNext)}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}><Field.Text name="branch_name" label="Branch Name *" /></Grid>
        <Grid item xs={12} sm={4}><Field.Text name="branch_id" label="Branch ID *" /></Grid>
        <Grid item xs={12} sm={4}><Field.Text name="branch_code" label="Branch Code *" /></Grid>
        <Grid item xs={12} sm={6}><Field.Text name="mobile_number" label="Mobile No *" inputProps={{
                  maxLength: 10,
                  onKeyPress: (event) => {
                    const charCode = event.which || event.keyCode;
                    if (charCode < 48 || charCode > 57) {
                      event.preventDefault();
                    }
                  },
                }} /></Grid>
        <Grid item xs={12} sm={6}><Field.Text name="secondary_mobile_number" label="Secondary Mobile No." inputProps={{
          maxLength: 10,
          onKeyPress: (event) => {
            const charCode = event.which || event.keyCode;
            if (charCode < 48 || charCode > 57) {
              event.preventDefault();
            }
          },
        }} /></Grid>
        <Grid item xs={12} sm={6}><Field.Text type="email" name="email" label="Email *" /></Grid>
        <Grid item xs={12} sm={6}><Field.Text type="email" name="secondary_email" label="Secondary Email" /></Grid>
        <Grid item xs={12} sm={6}><Field.Text name="gstin" label="GST No." /></Grid>
        <Grid item xs={12} sm={6}><Field.Text name="agreement_limit" label="Agreement Limit *" /></Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton type="submit" variant="contained">Next</LoadingButton>
      </Box>
    </Form>
  );
}
function AddressForm({ onNext, onPrevious, basicData, addressData }) {
  const methods = useForm({
    resolver: zodResolver(AddressSchema),
    defaultValues: { ...basicData, ...addressData }, // Merged data
  });
  // Reset form with merged basicData and addressData whenever these change
  useEffect(() => {
    methods.reset({
       ...basicData,
       ...addressData 
    });
  }, [basicData, addressData, methods]);
  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(onNext)}>
      <Grid container spacing={2}>
        {/* State Select Field */}
        <Grid item xs={12} sm={4}>
          <TextField
            select
            label="State"
            fullWidth
            {...methods.register('state')}
            value={methods.watch('state')} 
          >
            <MenuItem value="Maharashtra">Maharashtra</MenuItem>
            <MenuItem value="Delhi">Delhi</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
        {/* District Select Field */}
        <Grid item xs={12} sm={4}>
          <TextField
            select
            label="District"
            fullWidth
            {...methods.register('district')}
            value={methods.watch('district')} // Watch for changes in district
          >
            <MenuItem value="Maharashtra">Maharashtra</MenuItem>
            <MenuItem value="Delhi">Delhi</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
        {/* City Select Field */}
        <Grid item xs={12} sm={4}>
          <TextField
            select
            label="City"
            fullWidth
            {...methods.register('city')}
            value={methods.watch('city')} // Watch for changes in city
          >
            <MenuItem value="Nagpur">Nagpur</MenuItem>
            <MenuItem value="Mumbai">Mumbai</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>
        {/* Other Fields */}
        <Grid item xs={12} sm={4}><Field.Text name="pin_code" label="Pincode" /></Grid>
        <Grid item xs={12} sm={4}><Field.Text name="address_1" label="Address Line 1" /></Grid>
        <Grid item xs={12} sm={4}><Field.Text name="address_2" label="Address Line 2" /></Grid>
        <Grid item xs={12} sm={4}><Field.Text name="latitude" label="Latitude" /></Grid>
        <Grid item xs={12} sm={4}><Field.Text name="longitude" label="Longitude" /></Grid>
        <Grid item xs={12} sm={4}><Field.Text name="range" label="Range (Km)" /></Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <Button variant="contained" color="secondary" onClick={() => onPrevious(methods.getValues())}>Previous</Button>
        <LoadingButton type="submit" variant="contained" sx={{ ml: 2 }}>Submit</LoadingButton>
      </Box>
    </Form>
  );
}