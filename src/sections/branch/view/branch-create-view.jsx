import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Button from "@mui/material/Button";
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';


const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9]{1}[A-Z]{1}[0-9]{1}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Validation Schemas
const BasicDetailsSchema = zod.object({
  branch_name: zod.string().min(1, { message: 'Branch Name is required!' }),
  branch_id: zod.string().min(1, { message: 'Branch ID is required!' }),
  branch_code: zod.string().min(1, { message: 'Branch code is required!' }),
  email: zod
    .string()
    .nonempty({ message: 'Please enter the email address!' }) // Required validation
    .email({ message: 'Invalid email address!' }), // Email format validation
  mobile_number: zod
    .string()
    .nonempty({ message: 'Please enter the mobile number!' }) // Required validation
    .min(10, { message: 'Mobile number must be at least 10 digits!' }) // Minimum length
    .max(10, { message: 'Mobile number must be at most 10 digits!' }), // Maximum length
  gstin: zod.string()
    .optional()
    .refine((val) => val === '' || gstinRegex.test(val), {
      message: 'Invalid GSTIN format. Format should be like: 22AAAAA0000A1Z5',
    }),

  secondary_mobile_number: zod.string()
    .optional()
    .refine((val) => val === '' || /^[0-9]{10}$/.test(val), {
      message: 'Mobile number must be at most 10 digits!',
    }),

  secondary_email: zod
    .string()
    .optional()
    .refine((val) => val === '' || emailRegex.test(val), {
      message: 'Invalid email format!',
    }),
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

  address_2: zod.string()
    .optional(),
  range: zod.string().min(1, { message: 'Range is required!' }),
});
// Main Component
export function BranchCreateView() {

  const [step, setStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([false, false]); // 2 steps now
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errors, setErrors] = useState({});
  const [basicData, setbasicData] = useState({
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

  const handleNext = (data) => {
    if (step === 0) {
      setbasicData(data);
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

  const handleFinalSubmit = (data) => {

    console.log('Final Form Data:', data);
    // toast.success('Branch successfully created!');
  };


  return (
    <DashboardContent>
      <Box>
        <CustomBreadcrumbs
          heading="Add Branch"
          links={[
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Branch', href: paths.dashboard.branch },
            { name: 'New Branch' },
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
              // sx={{
              //   backgroundColor: completedSteps[index] ? '#4ac75f' : 'inherit',
              //   color: completedSteps[index] ? '#fff' : 'inherit',
              // }}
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
// Forms
function BasicDetailsForm({ onNext, onPrevious, basicData }) {
  const methods = useForm({
    resolver: zodResolver(BasicDetailsSchema),
    defaultValues: basicData,
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(''); // State for error message
  const [successMsg, setSuccessMsg] = useState(''); // State for success message
  const [departmentOptions, setDepartmentOptions] = useState([]);

  useEffect(() => {
    methods.reset(basicData); // Make sure values persist when the basicData changes
  }, [basicData, methods]);
  return (

    <Form methods={methods} onSubmit={methods.handleSubmit(onNext)}>
      {/* Display error message */}
      {
        !!errorMsg && (
          <Alert severity="error" sx={{ mb: 3 }
          }>
            {errorMsg}
          </Alert>
        )}
      {/* Display success message */}
      {
        !!successMsg && (
          <Alert severity="success" sx={{ mb: 3 }
          }>
            {successMsg}
          </Alert>
        )}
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
        <Grid item xs={12} sm={6}><Field.Text name="gstin" label="GST No." inputProps={{
          maxLength: 15,}} />
        </Grid>
        <Grid item xs={12} sm={6}><Field.Text name="agreement_limit" label="Agreement  Limit *" /></Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton type="submit" variant="contained">Next</LoadingButton>
      </Box>
    </Form>
  );
}
function AddressForm({ onNext, onPrevious, basicData, addressData }) {
  const navigate = useNavigate();
  const [completedSteps, setCompletedSteps] = useState([false, false]); // 2 steps now
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errors, setErrors] = useState({});
  const methods = useForm({
    resolver: zodResolver(AddressSchema),
    defaultValues: {
      ...basicData, // Use basicData as part of the default values
      state: '',
      district: '',
      city: '',
      address_1: '',
      address_2: '',
      pin_code: '',
      longitude: '',
      latitude: '',
      range: '',
    },
  });

  useEffect(() => {
    methods.reset({ ...basicData, ...addressData });  
  }, [addressData, basicData, methods]);

  const fetchCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        methods.setValue('latitude', latitude.toString());
        methods.setValue('longitude', longitude.toString());
        methods.trigger(['latitude', 'longitude']);
        // toast.success('Location fetched successfully!');
      },
      (error) => {
        console.error('Error fetching location:', error);
        toast.error('Failed to fetch location.');
      }
    );
  };
  const handleFinalSubmit = async (address) => {
    console.log("Merged Data:", address);
    const mergedData = { ...basicData, ...address }; 
    // setLoading(true);
    console.log('Final Form Data:', mergedData);
    setErrorMsg("");
    setSuccessMsg("");


    try {
      const res = await axiosInstance.post(endpoints.branch.addBranch, mergedData);
      // toast.success('Branch added successfully!');
      // setTimeout(() => setSuccessMsg(""), 3000);
      navigate(paths.dashboard.branch, {
        state: { successMsg: "Branch added successfully!" },
      });
      methods.reset();
    } catch (error) {
      setErrorMsg(error.message);
      setTimeout(() => setErrorMsg(""), 3000);
    } finally {
      setLoading(false);
    }
  };



  return (


    <Form methods={methods} onSubmit={methods.handleSubmit(handleFinalSubmit)}>
      {/* Display error message */}
      {
        !!errorMsg && (
          <Alert severity="error" sx={{ mb: 3 }
          }>
            {errorMsg}
          </Alert>
        )}
      {/* Display success message */}
      {
        !!successMsg && (
          <Alert severity="success" sx={{ mb: 3 }
          }>
            {successMsg}
          </Alert>
        )}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField select label="State"
            fullWidth
            error={!!methods.formState.errors.state}
            helperText={methods.formState.errors.state?.message}
            defaultValue={addressData.state}
            {...methods.register('state')} onBlur={() => methods.trigger('state')} >
            <MenuItem value="">Select State</MenuItem>
            <MenuItem value="Maharashtra">Maharashtra</MenuItem>
            <MenuItem value="Delhi">Delhi</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </TextField>


        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField select label="District" fullWidth
            error={!!methods.formState.errors.district}
            helperText={methods.formState.errors.district?.message}
            defaultValue={addressData.district}
            {...methods.register('district')} onBlur={() => methods.trigger('district')} >
            <MenuItem value="Maharashtra">Maharashtra</MenuItem>
            <MenuItem value="Delhi">Delhi</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField select label="City" fullWidth
            error={!!methods.formState.errors.city}
            helperText={methods.formState.errors.city?.message}
            defaultValue={addressData.city}
            {...methods.register('city')} onBlur={() => methods.trigger('city')} >
            <MenuItem value="Nagpur">Nagpur</MenuItem>
            <MenuItem value="Mumbai">Mumbai</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Field.Text name="pin_code" label="Pincode" inputProps={{
            maxLength: 6,
            minLength: 6,
            onKeyPress: (event) => {
              const charCode = event.which || event.keyCode;
              if (charCode < 48 || charCode > 57) {
                event.preventDefault();
              }
            },
          }} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Field.Text name="address_1" label="Branch Office Address Line 1" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Field.Text name="address_2" label="Branch Office Address Line 2" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Field.Text name="latitude" label="Latitude" disabled />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Field.Text name="longitude" label="Longitude" disabled />
        </Grid>
        <Grid item xs={12} sm={4} sx={{ mt: 1 }}>
          <Button variant="contained" color="primary" onClick={fetchCurrentLocation} > Get Current Location</Button>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Field.Text name="range" label="Range(Km)" />
        </Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton onClick={() => onPrevious(methods.getValues())} variant="outlined" sx={{ mr: 2 }}>Previous</LoadingButton>
        <LoadingButton type="submit" variant="contained" loading={loading} >  Finish  </LoadingButton>
        {/* <LoadingButton type="submit" variant="contained">Finsih</LoadingButton> */}
      </Box>
    </Form>
  );
}
