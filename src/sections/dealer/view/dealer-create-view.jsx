import { z as zod } from 'zod';
import React, { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '@mui/material/Button';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  Card,
  Grid,
  Alert,
  Stack,
  TextField,
  Autocomplete,
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import axiosInstance, { endpoints } from 'src/utils/axios';
import { toast } from 'src/components/snackbar';

import { DashboardContent } from 'src/layouts/dashboard';
import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

const STORAGE_KEY = 'your_storage_key';

// Sample data for dropdowns
const states = [
  { value: 'maharashtra', label: 'Maharashtra' },
  { value: 'gujarat', label: 'Gujarat' },
  { value: 'rajasthan', label: 'Rajasthan' },
];
const districts = {
  maharashtra: [
    { value: 'mumbai', label: 'Mumbai' },
    { value: 'pune', label: 'Pune' },
    { value: 'nagpur', label: 'Nagpur' },
  ],
  gujarat: [
    { value: 'ahmedabad', label: 'Ahmedabad' },
    { value: 'surat', label: 'Surat' },
    { value: 'vadodara', label: 'Vadodara' },
  ],
  rajasthan: [
    { value: 'jaipur', label: 'Jaipur' },
    { value: 'udaipur', label: 'Udaipur' },
    { value: 'jodhpur', label: 'Jodhpur' },
  ],
};
const cities = {
  mumbai: [
    { value: 'mumbai_city', label: 'Mumbai City' },
    { value: 'mumbai_suburban', label: 'Mumbai Suburban' },
  ],
  pune: [
    { value: 'pune_city', label: 'Pune City' },
    { value: 'pimpri_chinchwad', label: 'Pimpri Chinchwad' },
  ],
};

export function DealerCreateView() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const navigate = useNavigate();
  const router = useRouter();

  useEffect(() => {
    const fetchBranchIds = async () => {
      try {
        const response = await axiosInstance.get(endpoints.branch.GetAllbranch);
        const api_data = response.data;
        console.log('API Response11:', api_data);

        if (api_data && Array.isArray(api_data.results)) {
          const options = api_data.results.map((branch) => ({
            value: String(branch.id || branch.branch_id), // Convert to string
            label: branch.branch_name || branch.name || String(branch.id),
          }));
          console.log('Branch Options:', options);
          setBranchOptions(options);
        } else {
          setBranchOptions([]);
          toast.error('Invalid data format from branch API');
        }
      } catch (error) {
        setBranchOptions([]);
        toast.error('Failed to fetch branch IDs');
        console.error('Error fetching branch IDs:', error);
      }
    };

    fetchBranchIds();
  }, []);

  const DealerSchema = zod.object({
    branch_id: zod.string().min(1, { message: 'Branch ID is required!' }),
    code: zod.string().min(1, { message: 'Code is required!' }),
    name: zod.string().min(1, { message: 'Name is required!' }),
    state: zod.string().min(1, { message: 'State is required!' }),
    district: zod.string().min(1, { message: 'District is required!' }),
    city: zod.string().min(1, { message: 'City is required!' }),
    pin_code: zod.string().regex(/^\d{6}$/, { message: 'Pin code must be 6 digits!' }),
    address_1: zod.string().min(1, { message: 'Address Line 1 is required!' }),
    address_2: zod.string().optional(),
    latitude: zod.number().min(-90).max(90, { message: 'Latitude must be between -90 and 90!' }).optional(),
    longitude: zod.number().min(-180).max(180, { message: 'Longitude must be between -180 and 180!' }).optional(),
    mobile_number: zod.string().regex(/^\d{10}$/, { message: 'Mobile number must be 10 digits!' }),
    email: zod.string().email({ message: 'Invalid email address!' }).min(1, { message: 'Email is required!' }),
    manufacturer: zod.string().optional(),
    range: zod.string().optional(),
    image: zod.any().optional().refine(
      (file) => !file || (file instanceof File && ['image/jpeg', 'image/png'].includes(file.type)),
      { message: 'Image must be a valid JPEG or PNG file' }
    ),
    image2: zod.any().optional().refine(
      (file) => !file || (file instanceof File && ['image/jpeg', 'image/png'].includes(file.type)),
      { message: 'Image 2 must be a valid JPEG or PNG file' }
    ),
    image3: zod.any().optional().refine(
      (file) => !file || (file instanceof File && ['image/jpeg', 'image/png'].includes(file.type)),
      { message: 'Image 3 must be a valid JPEG or PNG file' }
    ),
  });

  const methods = useForm({
    resolver: zodResolver(DealerSchema),
    defaultValues: {
      branch_id: '',
      code: '',
      name: '',
      state: '',
      district: '',
      city: '',
      pin_code: '',
      address_1: '',
      address_2: '',
      latitude: undefined,
      longitude: undefined,
      mobile_number: '',
      email: '',
      manufacturer: '',
      range: '',
      image: null,
      image2: null,
      image3: null,
    },
  });

  const { setValue } = methods;

  // File removal handlers
  const handleRemoveFile = useCallback(() => {
    setValue('image', null, { shouldValidate: true });
  }, [setValue]);

  const handleRemoveFile2 = useCallback(() => {
    setValue('image2', null, { shouldValidate: true });
  }, [setValue]);

  const handleRemoveFile3 = useCallback(() => {
    setValue('image3', null, { shouldValidate: true });
  }, [setValue]);

  const fetchCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const formattedLatitude = parseFloat(latitude.toFixed(6));
        const formattedLongitude = parseFloat(longitude.toFixed(6));
        methods.setValue('latitude', formattedLatitude);
        methods.setValue('longitude', formattedLongitude);
        methods.trigger(['latitude', 'longitude']);
        toast.success('Location fetched successfully!');
      },
      (error) => {
        console.error('Error fetching location:', error);
        toast.error('Failed to fetch location.');
      }
    );
  };

  const handleSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      // Log form data before constructing FormData
      console.log('Form Data:', {
        image: data.image ? { name: data.image.name, type: data.image.type, size: data.image.size } : null,
        image2: data.image2 ? { name: data.image2.name, type: data.image2.type, size: data.image2.size } : null,
        image3: data.image3 ? { name: data.image3.name, type: data.image3.type, size: data.image3.size } : null,
      });

      const formData = new FormData();
      formData.append('branch_id', String(data.branch_id).trim());
      formData.append('code', data.code.trim());
      formData.append('name', data.name.trim());
      formData.append('state', data.state.trim());
      formData.append('district', data.district.trim());
      formData.append('city', data.city.trim());
      formData.append('pin_code', data.pin_code);
      formData.append('address_1', data.address_1.trim());
      formData.append('address_2', data.address_2?.trim() || '');
      formData.append('latitude', data.latitude ? data.latitude.toFixed(6) : '');
      formData.append('longitude', data.longitude ? data.longitude.toFixed(6) : '');
      formData.append('mobile_number', data.mobile_number);
      formData.append('email', data.email);
      formData.append('manufacturer', data.manufacturer?.trim() || '');
      formData.append('range', data.range?.trim() || '');

      // Append file fields only if they are valid File objects
      if (data.image && data.image instanceof File) {
        console.log('Appending image:', data.image.name, data.image.type, data.image.size);
        formData.append('image', data.image);
      }
      if (data.image2 && data.image2 instanceof File) {
        console.log('Appending image2:', data.image2.name, data.image2.type, data.image2.size);
        formData.append('image2', data.image2);
      }
      if (data.image3 && data.image3 instanceof File) {
        console.log('Appending image3:', data.image3.name, data.image3.type, data.image3.size);
        formData.append('image3', data.image3);
      }

      // Log FormData for debugging
      Array.from(formData.entries()).forEach(([key, value]) => {
        console.log(`FormData ${key}:`, value, typeof value, value instanceof File ? value : 'Not a File');
      });

      const addDealer = await axiosInstance.post(endpoints.dealer.addDealer, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      console.log('API Response:', addDealer.data);
      setSuccessMsg('Dealer added successfully!');

      setTimeout(() => setSuccessMsg(''), 3000);

      navigate(paths.dashboard.dealer, {
        state: { successMsg: 'Dealer added successfully!' },
      });

      methods.reset();
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
      setErrorMsg(error.response?.data?.message || error.message);
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const formatToSixDecimals = (value) => (value !== undefined && value !== null ? Number(value).toFixed(6) : '');

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Add Dealer"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Dealer', href: paths.dashboard.dealer },
          { name: 'New Dealer' },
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
                  <Controller
                    name="branch_id"
                    control={methods.control}
                    render={({ field, fieldState: { error } }) => (
                      <Autocomplete
                        {...field}
                        options={branchOptions}
                        getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
                        isOptionEqualToValue={(option, value) => option.value === (typeof value === 'string' ? value : value.value)}
                        onChange={(event, newValue) => {
                          field.onChange(newValue ? newValue.value : '');
                          console.log('Selected branch_id:', newValue ? newValue.value : '');
                        }}
                        value={branchOptions.find((option) => option.value === field.value) || null}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Branch ID *"
                            error={!!error}
                            helperText={error ? error.message : ''}
                            fullWidth
                          />
                        )}
                        noOptionsText="No branches found"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Text name="code" label="Code *" />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Text name="name" label="Name *" />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Text
                    name="mobile_number"
                    label="Mobile Number *"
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
                <Grid item xs={12} sm={4}>
                  <Field.Text name="email" label="Email *" type="email" />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Text name="manufacturer" label="Manufacturer" />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Controller
                    name="state"
                    control={methods.control}
                    render={({ field, fieldState: { error } }) => (
                      <Autocomplete
                        {...field}
                        options={states}
                        getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
                        isOptionEqualToValue={(option, value) => option.value === (typeof value === 'string' ? value : value.value)}
                        onChange={(event, newValue) => {
                          field.onChange(newValue ? newValue.value : '');
                          methods.setValue('district', ''); // Reset district when state changes
                          methods.setValue('city', ''); // Reset city when state changes
                          console.log('Selected state:', newValue ? newValue.value : '');
                        }}
                        value={states.find((option) => option.value === field.value) || null}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="State *"
                            error={!!error}
                            helperText={error ? error.message : ''}
                            fullWidth
                          />
                        )}
                        noOptionsText="No states found"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Controller
                    name="district"
                    control={methods.control}
                    render={({ field, fieldState: { error } }) => (
                      <Autocomplete
                        {...field}
                        options={districts[methods.watch('state')] || []}
                        getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
                        isOptionEqualToValue={(option, value) => option.value === (typeof value === 'string' ? value : value.value)}
                        onChange={(event, newValue) => {
                          field.onChange(newValue ? newValue.value : '');
                          methods.setValue('city', ''); // Reset city when district changes
                          console.log('Selected district:', newValue ? newValue.value : '');
                        }}
                        value={(districts[methods.watch('state')] || []).find((option) => option.value === field.value) || null}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="District *"
                            error={!!error}
                            helperText={error ? error.message : methods.watch('state') ? '' : 'Select State First'}
                            fullWidth
                            disabled={!methods.watch('state')}
                          />
                        )}
                        noOptionsText="Select State First"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Controller
                    name="city"
                    control={methods.control}
                    render={({ field, fieldState: { error } }) => (
                      <Autocomplete
                        {...field}
                        options={cities[methods.watch('district')] || []}
                        getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
                        isOptionEqualToValue={(option, value) => option.value === (typeof value === 'string' ? value : value.value)}
                        onChange={(event, newValue) => {
                          field.onChange(newValue ? newValue.value : '');
                          console.log('Selected city:', newValue ? newValue.value : '');
                        }}
                        value={(cities[methods.watch('district')] || []).find((option) => option.value === field.value) || null}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="City *"
                            error={!!error}
                            helperText={error ? error.message : methods.watch('district') ? '' : 'Select District First'}
                            fullWidth
                            disabled={!methods.watch('district')}
                          />
                        )}
                        noOptionsText="Select District First"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Text
                    name="pin_code"
                    label="Pin Code *"
                    inputProps={{
                      maxLength: 6,
                      minLength: 6,
                      onKeyPress: (event) => {
                        const charCode = event.which || event.keyCode;
                        if (charCode < 48 || charCode > 57) {
                          event.preventDefault();
                        }
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Text name="range" label="Range" />
                </Grid>
                <Grid container item xs={12} spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Field.Text name="address_1" label="Address Line 1 *" />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Field.Text name="address_2" label="Address Line 2" />
                  </Grid>
                </Grid>
                <Grid container item xs={12} spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      label="Latitude"
                      type="number"
                      {...methods.register('latitude')}
                      value={formatToSixDecimals(methods.watch('latitude'))}
                      disabled
                      fullWidth
                      error={!!methods.formState.errors.latitude}
                      helperText={methods.formState.errors.latitude?.message}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      label="Longitude"
                      type="number"
                      {...methods.register('longitude')}
                      value={formatToSixDecimals(methods.watch('longitude'))}
                      disabled
                      fullWidth
                      error={!!methods.formState.errors.longitude}
                      helperText={methods.formState.errors.longitude?.message}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Button variant="contained" color="primary" onClick={fetchCurrentLocation} sx={{ mt: 1, mb: 2 }}>
                      Get Current Location
                    </Button>
                  </Grid>
                </Grid>
                
                <Grid item xs={12} sm={4}>
                  <Field.Upload name="image" maxSize={3145728} accept="image/jpeg,image/png" onDelete={handleRemoveFile} />
                </Grid>
                
                <Grid item xs={12} sm={4}>
                  <Field.Upload name="image2" label="Image 2" accept="image/jpeg,image/png" onDelete={handleRemoveFile2} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Field.Upload name="image3" label="Image 3" accept="image/jpeg,image/png" onDelete={handleRemoveFile3} />
                </Grid>
                
              </Grid>

              <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ mt: 3 }} spacing={1}>
                <Button
                  component={RouterLink}
                  variant="contained"
                  color="inherit"
                  href={paths.dashboard.dealer}
                  sx={{ mr: 2 }}
                >
                  Cancel
                </Button>
                <LoadingButton variant="contained" type="submit" loading={loading}>
                  Create Dealer
                </LoadingButton>
              </Stack>
            </Form>
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}