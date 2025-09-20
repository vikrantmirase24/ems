import { z as zod } from 'zod';
import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '@mui/material/Button';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  Card,
  Grid,
  Alert,
  Stack,
  TextField,
  MenuItem,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
  Box,
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import axiosInstance, { endpoints } from 'src/utils/axios';
import { toast } from 'src/components/snackbar';

import { DashboardContent } from 'src/layouts/dashboard';
import { Form, Field } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

// Base URL for the backend
const BASE_URL = axiosInstance.defaults.baseURL || 'http://localhost:8000';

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

export function DealerEditView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [existingImages, setExistingImages] = useState({ image: null, image2: null, image3: null });

  // Validation Schema using Zod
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

  // React Hook Form setup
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

  const { watch, setValue, trigger } = methods;
  const values = watch();

  // Handlers for image removal
  const handleRemoveFile = useCallback(
    (fieldName) => {
      setValue(fieldName, null, { shouldValidate: true });
      setExistingImages((prev) => ({ ...prev, [fieldName]: null }));
      trigger(fieldName);
      console.info(`Removed file from ${fieldName}`);
    },
    [setValue, trigger]
  );

  const handleRemoveAllFiles = useCallback(
    (fieldName) => {
      setValue(fieldName, null, { shouldValidate: true });
      setExistingImages((prev) => ({ ...prev, [fieldName]: null }));
      trigger(fieldName);
      console.info(`Removed all files from ${fieldName}`);
    },
    [setValue, trigger]
  );

  // Handle image upload to replace the first image
  const handleImageUpload = useCallback(
    (file, fieldName) => {
      if (file && file instanceof File) {
        setValue('image', file, { shouldValidate: true });
        setValue('image2', null, { shouldValidate: true });
        setValue('image3', null, { shouldValidate: true });
        trigger(['image', 'image2', 'image3']);
        console.info('Uploaded file replaced image', file.name);
      }
    },
    [setValue, trigger]
  );

  // Fetch branch IDs
  useEffect(() => {
    const fetchBranchIds = async () => {
      try {
        const response = await axiosInstance.get(endpoints.branch.GetAllbranch);
        const api_data = response.data;
        if (api_data && Array.isArray(api_data.results)) {
          const options = api_data.results.map((branch) => ({
            value: String(branch.id || branch.branch_id),
            label: branch.branch_name || branch.name || String(branch.id),
          }));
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

  // Fetch dealer details on component mount
  useEffect(() => {
    if (!id) {
      setErrorMsg('Invalid dealer ID.');
      return;
    }

    const fetchDealerDetails = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(endpoints.dealer.getDealerById(id));
        const data = response.data.data || response.data;
        console.log('Fetched Dealer Data:', data);

        // Store existing image URLs with base URL prepended
        setExistingImages({
          image: data.image ? `${BASE_URL}${data.image}` : null,
          image2: data.image2 ? `${BASE_URL}${data.image2}` : null,
          image3: data.image3 ? `${BASE_URL}${data.image3}` : null,
        });

        // Reset the form with fetched values
        methods.reset({
          branch_id: String(data.branch_id || ''),
          code: data.code || '',
          name: data.name || '',
          state: data.state || '',
          district: data.district || '',
          city: data.city || '',
          pin_code: data.pin_code || '',
          address_1: data.address_1 || '',
          address_2: data.address_2 || '',
          latitude: data.latitude ? parseFloat(data.latitude) : undefined,
          longitude: data.longitude ? parseFloat(data.longitude) : undefined,
          mobile_number: data.mobile_number || '',
          email: data.email || '',
          manufacturer: data.manufacturer || '',
          range: data.range || '',
          image: null,
          image2: null,
          image3: null,
        });
      } catch (error) {
        setErrorMsg('Failed to fetch dealer details.');
        console.error('Error fetching dealer details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDealerDetails();
  }, [id, methods]);

  // Handle form submission
  const handleSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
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

      // Construct the update URL by calling UpdateDealer as a function
      const updateUrl = endpoints.dealer.UpdateDealer(id);
      console.log('Update URL:', updateUrl);

      const updateDealer = await axiosInstance.patch(updateUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      console.log('API Response:', updateDealer.data);
      setSuccessMsg('Dealer updated successfully!');

      setTimeout(() => {
        setSuccessMsg('');
        navigate(paths.dashboard.dealer);
      }, 2000);

      methods.reset();
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
      setErrorMsg(error.response?.data?.message || 'Failed to update dealer.');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setLoading(false);
    }
  };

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

  const formatToSixDecimals = (value) => (value !== undefined && value !== null ? Number(value).toFixed(6) : '');

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit Dealer"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Dealer', href: paths.dashboard.dealer },
          { name: 'Edit Dealer' },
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
                  <TextField
                    select
                    label="Branch ID *"
                    {...methods.register('branch_id')}
                    value={methods.watch('branch_id') || ''}
                    fullWidth
                    error={!!methods.formState.errors.branch_id}
                    helperText={methods.formState.errors.branch_id?.message}
                    onChange={(e) => {
                      console.log('Selected branch_id type:', typeof e.target.value, e.target.value);
                      methods.setValue('branch_id', String(e.target.value));
                    }}
                  >
                    <MenuItem value="">Select Branch ID</MenuItem>
                    {branchOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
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
                  <TextField
                    select
                    label="State *"
                    {...methods.register('state')}
                    value={methods.watch('state') || ''}
                    fullWidth
                    error={!!methods.formState.errors.state}
                    helperText={methods.formState.errors.state?.message}
                    onChange={(e) => methods.setValue('state', e.target.value)}
                  >
                    <MenuItem value="">Select State</MenuItem>
                    {states.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    select
                    label="District *"
                    {...methods.register('district')}
                    value={methods.watch('district') || ''}
                    fullWidth
                    error={!!methods.formState.errors.district}
                    helperText={methods.formState.errors.district?.message}
                    onChange={(e) => methods.setValue('district', e.target.value)}
                  >
                    <MenuItem value="">Select District</MenuItem>
                    {districts[methods.watch('state')]?.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    )) || <MenuItem value="" disabled>Select State First</MenuItem>}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    select
                    label="City *"
                    {...methods.register('city')}
                    value={methods.watch('city') || ''}
                    fullWidth
                    error={!!methods.formState.errors.city}
                    helperText={methods.formState.errors.city?.message}
                    onChange={(e) => methods.setValue('city', e.target.value)}
                  >
                    <MenuItem value="">Select City</MenuItem>
                    {cities[methods.watch('district')]?.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    )) || <MenuItem value="" disabled>Select District First</MenuItem>}
                  </TextField>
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
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Image
                    </Typography>
                    <Field.Upload
                      thumbnail
                      name="image"
                      maxSize={3145728}
                      onRemove={() => handleRemoveFile('image')}
                      onRemoveAll={() => handleRemoveAllFiles('image')}
                      onUpload={(file) => handleImageUpload(file, 'image')}
                      accept="image/jpeg,image/png"
                      sx={{ width: '100%', mb: 2 }}
                    />
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {existingImages.image && (
                        <Box sx={{ position: 'relative' }}>
                          <img
                            src={existingImages.image}
                            alt="Dealer primary visual"
                            style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 4 }}
                            onError={(e) => {
                              console.error('Image load error:', existingImages.image);
                              setExistingImages((prev) => ({ ...prev, image: null }));
                            }}
                          />
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() => handleRemoveFile('image')}
                            sx={{ position: 'absolute', top: 0, right: 0, mt: -1, mr: -1 }}
                          >
                            X
                          </Button>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Image 2
                    </Typography>
                    <Field.Upload
                      thumbnail
                      name="image2"
                      maxSize={3145728}
                      onRemove={() => handleRemoveFile('image2')}
                      onRemoveAll={() => handleRemoveAllFiles('image2')}
                      onUpload={() => console.info('Image 2 uploaded')}
                      accept="image/jpeg,image/png"
                      sx={{ width: '100%', mb: 2 }}
                    />
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {existingImages.image2 && (
                        <Box sx={{ position: 'relative' }}>
                          <img
                            src={existingImages.image2}
                            alt="Dealer secondary visual"
                            style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 4 }}
                            onError={(e) => {
                              console.error('Image 2 load error:', existingImages.image2);
                              setExistingImages((prev) => ({ ...prev, image2: null }));
                            }}
                          />
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() => handleRemoveFile('image2')}
                            sx={{ position: 'absolute', top: 0, right: 0, mt: -1, mr: -1 }}
                          >
                            X
                          </Button>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Image 3
                    </Typography>
                    <Field.Upload
                      thumbnail
                      name="image3"
                      maxSize={3145728}
                      onRemove={() => handleRemoveFile('image3')}
                      onRemoveAll={() => handleRemoveAllFiles('image3')}
                      onUpload={() => console.info('Image 3 uploaded')}
                      accept="image/jpeg,image/png"
                      sx={{ width: '100%', mb: 2 }}
                    />
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {existingImages.image3 && (
                        <Box sx={{ position: 'relative' }}>
                          <img
                            src={existingImages.image3}
                            alt="Dealer tertiary visual"
                            style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 4 }}
                            onError={(e) => {
                              console.error('Image 3 load error:', existingImages.image3);
                              setExistingImages((prev) => ({ ...prev, image3: null }));
                            }}
                          />
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() => handleRemoveFile('image3')}
                            sx={{ position: 'absolute', top: 0, right: 0, mt: -1, mr: -1 }}
                          >
                            X
                          </Button>
                        </Box>
                      )}
                    </Box>
                  </Box>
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
                  Update Dealer
                </LoadingButton>
              </Stack>
            </Form>
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}