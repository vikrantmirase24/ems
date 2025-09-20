import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Radio from '@mui/material/Radio';
import Select from '@mui/material/Select';
import Divider from '@mui/material/Divider';
import { ListItemText } from '@mui/material';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import FormLabel from '@mui/material/FormLabel';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';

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
  bank_name: zod.string().optional(),
  branch_name: zod.string().optional(),
  ifsc_code: zod.string().optional(),
  account_number: zod.string().optional(),
});

// const OfficialInfoSchema = zod.object({
//   reporting_to: zod.string().min(1, { message: 'Reporting To is required!' }),
//   department_id: zod.string().min(1, { message: 'Department is required!' }),
//   designation_id: zod.string().min(1, { message: 'Designation is required!' }),
//   role_id: zod.string().min(1, { message: 'Role is required!' }),
//   branch_id: zod.string().min(1, { message: 'Source Branch is required!' }),
//   branches: zod.array(zod.string()).optional(),
//   level: zod.number().int().min(1, { message: 'Level must be a valid integer!' }),
//   two_factor: zod.enum(['1', '0'], { message: 'Two Factor must be 1 (Yes) or 0 (No)!' }),
//   employment_status: zod.enum(['1', '0', '2'], {
//     message: 'Employment Status must be 1 (Active), 0 (Deactive), or 2 (Terminate)!',
//   }),
//   remark: zod.string().optional().refine(
//     (val, ctx) => {
//       const employmentStatus = ctx.parent.employment_status;
//       if (['0', '2'].includes(employmentStatus) && (!val || val.trim() === '')) {
//         return false;
//       }
//       return true;
//     },
//     { message: 'Remark is required when employment status is Deactive or Terminate!' }
//   ),
//   profile_photo: zod.any().optional(),
//   signature: zod.any().optional(),
// });


const OfficialInfoSchema = zod.object({
  reporting_to: zod.string().min(1, { message: 'Reporting To is required!' }),
  department_id: zod.string().min(1, { message: 'Department is required!' }),
  designation_id: zod.string().min(1, { message: 'Designation is required!' }),
  role_id: zod.string().min(1, { message: 'Role is required!' }),
  branch_id: zod.string().min(1, { message: 'Source Branch is required!' }),
  branches: zod.array(zod.string()).optional(),
  level: zod.number().int().min(1, { message: 'Level must be a valid integer!' }),
  two_factor: zod.enum(['1', '0'], { message: 'Two Factor must be 1 (Yes) or 0 (No)!' }),
  employment_status: zod.enum(['1', '0', '2'], {
    message: 'Employment Status must be 1 (Active), 0 (Deactive), or 2 (Terminate)!',
  }),
  profile_photo: zod.any().optional(),
  signature: zod.any().optional(),
  remarks: zod.string().optional().refine(
    (val, ctx) => {
      // Safely access employment_status, default to '1' if undefined
      const employmentStatus = ctx?.parent?.employment_status || '1';
      if (['0', '2'].includes(employmentStatus) && (!val || val.trim() === '')) {
        return false;
      }
      return true;
    },
    { message: 'Remarks is required when employment status is Deactive or Terminate!' }
  ),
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

export function EmployeeCreateView() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([false, false, false, false, false]);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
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
    employee_id: '',
    reporting_to: '',
    department_id: '',
    designation_id: '',
    role_id: '',
    branch_id: '',
    branches: [],
    level: 1,
    two_factor: '1',
    employment_status: '1',
    profile_photo: null,
    signature: null,
    profile_photo_url: '',
    signature_url: '',
    remarks: '',
  });

  const fetchBasicProfileData = useCallback(async (employeeId) => {
    try {
      const response = await axiosInstance.get(endpoints.employee.getbasicDetailsById(employeeId));
      console.log('🔵 Fetched Basic Profile Data:', response.data);
      if (response.status === 200 && response.data.data) {
        const fetchedData = response.data.data;
        setFormData((prevData) => ({
          ...prevData,
          name: fetchedData.name || '',
          employee_code: fetchedData.employee_code || '',
          email: fetchedData.email || '',
          mobile_number: fetchedData.mobile_number || '',
          dob: fetchedData.dob || '',
          gender: fetchedData.gender || '',
          employee_id: fetchedData.id || prevData.employee_id,
        }));
        return fetchedData;
      }
      return null;
    } catch (error) {
      console.error('🚨 Error fetching Basic Profile data:', error.response?.data || error);
      toast.error('Failed to fetch Basic Profile data. Please try again.');
      return null;
    }
  }, []);

  // Function to fetch Address data
  const fetchAddressData = useCallback(async (employeeId) => {
    try {
      const response = await axiosInstance.get(endpoints.employee.getAddressDetailsById(employeeId));
      console.log('🔵 Fetched Address Data:', response.data);
      if (response.status === 200 && response.data.data) {
        const fetchedData = response.data.data;
        setFormData((prevData) => ({
          ...prevData,
          state: fetchedData.state || '',
          district: fetchedData.district || '',
          city: fetchedData.city || '',
          address: fetchedData.address || '',
          pincode: fetchedData.pincode || '',
        }));
        return fetchedData;
      }
      return null;
    } catch (error) {
      console.error('🚨 Error fetching Address data:', error.response?.data || error);
      toast.error('Failed to fetch Address data. Please try again.');
      return null;
    }
  }, []);

  // Function to fetch Bank Details data
  const fetchBankDetailsData = useCallback(async (employeeId) => {
    try {
      const response = await axiosInstance.get(endpoints.employee.getBankDetailsById(employeeId));
      console.log('🔵 Fetched Bank Details Data:', response.data);
      if (response.status === 200 && response.data.data) {
        const fetchedData = response.data.data;
        setFormData((prevData) => ({
          ...prevData,
          bank_name: fetchedData.bank_name || '',
          branch_name: fetchedData.branch_name || '',
          account_number: fetchedData.account_number || '',
          ifsc_code: fetchedData.ifsc_code || '',
        }));
        return fetchedData;
      }
      return null;
    } catch (error) {
      console.error('🚨 Error fetching Bank Details data:', error.response?.data || error);
      toast.error('Failed to fetch Bank Details data. Please try again.');
      return null;
    }
  }, []);

  // Function to fetch Official Information data
  // const fetchOfficialInfoData = useCallback(async (employeeId) => {
  //   try {
  //     const response = await axiosInstance.get(endpoints.employee.getOfficialDetailsById(employeeId));
  //     console.log('🔵 Fetched Official Information Data:', response.data);
  //     if (response.status === 200 && response.data.results) {
  //       const fetchedData = response.data.results;
  //       console.log('🔵 Fetched Official Information Data1:', fetchedData);
  //       setFormData((prevData) => ({
  //         ...prevData,
  //         reporting_to: fetchedData.reporting_to?.toString() || '',
  //         department_id: fetchedData.department_id?.toString() || '',
  //         designation_id: fetchedData.designation_id?.toString() || '',
  //         role_id: fetchedData.role_id?.toString() || '',
  //         branch_id: fetchedData.branch_id?.toString() || '',
  //         branches: fetchedData.branches?.map((id) => id.toString()) || [],
  //         level: fetchedData.level || 1,
  //         two_factor: fetchedData.two_factor?.toString() || '1',
  //         employment_status: fetchedData.employment_status?.toString() || '1',
  //         profile_photo: null,
  //         signature: null,
  //         profile_photo_url: fetchedData.profile_photo_url || '',
  //         signature_url: fetchedData.signature_url || '',
  //       }));
  //       console.log('🔵 Fetched Official Information Data4:', fetchedData.profile_photo);
  //       return fetchedData;
  //     }
  //     return null;
  //   } catch (error) {
  //     if (error.response?.status === 404) {
  //       console.log('🔵 Official Information not found for employee_id:', employeeId);
  //       return null;
  //     }
  //     console.error('🚨 Error fetching Official Information data:', error.response?.data || error);
  //     toast.error('Failed to fetch Official Information data. Please try again.');
  //     return null;
  //   }
  // }, []);
  const fetchOfficialInfoData = useCallback(async (employeeId) => {
    try {
      const response = await axiosInstance.get(endpoints.employee.getOfficialDetailsById(employeeId));
      console.log('🔵 Fetched Official Information Data:', response.data);
      if (response.status === 200 && response.data.results) {
        const fetchedData = response.data.results;
        // Validate employment_status
        const validEmploymentStatus = ['1', '0', '2'].includes(fetchedData.employment_status?.toString())
          ? fetchedData.employment_status.toString()
          : '1'; // Default to '1' if invalid
        setFormData((prevData) => ({
          ...prevData,
          reporting_to: fetchedData.reporting_to?.toString() || '',
          department_id: fetchedData.department_id?.toString() || '',
          designation_id: fetchedData.designation_id?.toString() || '',
          role_id: fetchedData.role_id?.toString() || '',
          branch_id: fetchedData.branch_id?.toString() || '',
          branches: fetchedData.branches?.map((id) => id.toString()) || [],
          level: fetchedData.level || 1,
          two_factor: fetchedData.two_factor?.toString() || '1',
          employment_status: validEmploymentStatus,
          profile_photo: null,
          signature: null,
          profile_photo_url: fetchedData.profile_photo_url || '',
          signature_url: fetchedData.signature_url || '',
          remarks: fetchedData.remarks || '',
        }));
        return fetchedData;
      }
      console.log('🔵 No Official Information found for employee_id:', employeeId);
      return null;
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('🔵 Official Information not found for employee_id:', employeeId);
        return null;
      }
      console.error('🚨 Error fetching Official Information data:', error.response?.data || error);
      toast.error('Failed to fetch Official Information data. Please try again.');
      return null;
    }
  }, []);
  // const handleNext = async (data) => {

  //    setErrorMsg('');
  //   setSuccessMsg('');
  //   const updatedFormData = { ...formData, ...data, employee_id: formData.employee_id };
  //   setFormData(updatedFormData);

  //   try {
  //     const createEndpoints = [
  //       endpoints.employee.AddBasicDetails,
  //       endpoints.employee.AddAddressDetails,
  //       endpoints.employee.AddBankDetails,
  //       endpoints.employee.AddOfficialInformation,
  //       endpoints.employee.AddNomineeDetails,
  //     ];

  //     const updateEndpoints = [
  //       endpoints.employee.updateBasicDetails,
  //       endpoints.employee.updateAddressDetails,
  //       endpoints.employee.updateBankDetails,
  //       endpoints.employee.updateOfficialInformation,
  //       endpoints.employee.updateNomineeDetails,
  //     ];

  //     if (step > 0 && !updatedFormData.employee_id) {
  //       console.error('🚨 Cannot proceed! Missing employee_id for step', step);
  //       toast.error('Employee ID is missing! Please complete basic profile first.');
  //       return;
  //     }

  //     let payload = updatedFormData;
  //     let endpoint = createEndpoints[step];
  //     let method = 'post';

  //     if (updatedFormData.employee_id && completedSteps[step]) {
  //       endpoint = updateEndpoints[step].replace(':id', updatedFormData.employee_id);
  //       method = 'patch';
  //     }

  //     if (step === 3) {
  //       const formDataPayload = new FormData();
  //       const fieldMap = {
  //         employee_id: 'employee_id',
  //         reporting_to: 'reporting_to',
  //         department_id: 'department_id',
  //         designation_id: 'designation_id',
  //         role_id: 'role_id',
  //         branch_id: 'branch_id',
  //         level: 'level',
  //         two_factor: 'two_factor',
  //         employment_status: 'employment_status',
  //         profile_photo: 'profile_photo',
  //         signature: 'signature',
  //         branches: 'multibranch_id[]',
  //         remarks: 'remarks',
  //       };

  //       const requiredFields = [
  //         'employee_id',
  //         'reporting_to',
  //         'department_id',
  //         'designation_id',
  //         'role_id',
  //         'branch_id',
  //         'level',
  //         'two_factor',
  //         'employment_status',
  //         'profile_photo',
  //         'signature',
  //         'branches',
  //         'remarks',
  //       ];

  //       // requiredFields.forEach((key) => {
  //       //   const apiKey = fieldMap[key] || key;
  //       //   const value = updatedFormData[key];
  //       //   if (value !== null && value !== undefined) {
  //       //     if (['employee_id', 'reporting_to', 'department_id', 'designation_id', 'role_id', 'branch_id', 'level'].includes(key)) {
  //       //       formDataPayload.append(apiKey, parseInt(value, 10).toString());
  //       //     } else if (['two_factor', 'employment_status'].includes(key)) {
  //       //       formDataPayload.append(apiKey, parseInt(value, 10).toString());
  //       //     } else if (key === 'branches' && Array.isArray(value) && value.length > 0) {
  //       //       value.forEach((branch_id, index) => {
  //       //         formDataPayload.append('multibranch_id[]', parseInt(branch_id, 10).toString());
  //       //         // console.log(`📤 Appending multibranch_id[${index}]: ${branch_id} (list format)`);
  //       //       });
  //       //       // Fixed string format with radix
  //       //       formDataPayload.append('multibranch_id', `[${value.map(v => parseInt(v, 10)).join(',')}]`);
  //       //       // console.log(`📤 Appending multibranch_id: [${value.map(v => parseInt(v, 10)).join(',')}] (string format)`);
  //       //     } else if (['profile_photo', 'signature'].includes(key) && value instanceof File) {
  //       //       formDataPayload.append(apiKey, value);
  //       //     } else if (['profile_photo', 'signature'].includes(key) && value instanceof FileList && value.length > 0) {
  //       //       formDataPayload.append(apiKey, value.item(0));
  //       //     }
  //       //   }
  //       // });

  //       // Enhanced payload debug

  //       requiredFields.forEach((key) => {
  //         const apiKey = fieldMap[key] || key;
  //         const value = updatedFormData[key];
  //         if (value !== null && value !== undefined) {
  //           if (['employee_id', 'reporting_to', 'department_id', 'designation_id', 'role_id', 'branch_id', 'level'].includes(key)) {
  //             formDataPayload.append(apiKey, parseInt(value, 10).toString());
  //           } else if (['two_factor', 'employment_status'].includes(key)) {
  //             formDataPayload.append(apiKey, parseInt(value, 10).toString());
  //           } else if (key === 'branches' && Array.isArray(value) && value.length > 0) {
  //             value.forEach((branch_id, index) => {
  //               formDataPayload.append('multibranch_id[]', parseInt(branch_id, 10).toString());
  //             });
  //             formDataPayload.append('multibranch_id', `[${value.map(v => parseInt(v, 10)).join(',')}]`);
  //           } else if (['profile_photo', 'signature'].includes(key) && value instanceof File) {
  //             formDataPayload.append(apiKey, value);
  //           } else if (['profile_photo', 'signature'].includes(key) && value instanceof FileList && value.length > 0) {
  //             formDataPayload.append(apiKey, value.item(0));
  //           } else if (key === 'remarks') {
  //             // Explicitly append remarks, even if empty
  //             formDataPayload.append(apiKey, value || '');
  //           } else {
  //             formDataPayload.append(apiKey, value);
  //           }
  //         } else if (key === 'remarks') {
  //           // Append empty string for remarks if undefined/null
  //           formDataPayload.append(apiKey, '');
  //         }
  //       });

  //       const payloadDebug = {};
  //       formDataPayload.forEach((value, key) => {
  //         if (key.startsWith('multibranch_id[]')) {
  //           payloadDebug[key] = (payloadDebug[key] || []).concat(value);
  //         } else if (key === 'multibranch_id') {
  //           payloadDebug[key] = value;
  //         } else {
  //           payloadDebug[key] = value instanceof File ? value.name : value;
  //         }
  //       });
  //       console.log('📤 FormData Payload Debug:', payloadDebug);

  //       payload = formDataPayload;
  //     }

  //     console.log(`📤 Sending ${method.toUpperCase()} request to ${endpoint} with data:`, updatedFormData);
  //     const response = await axiosInstance[method](endpoint, payload);
  //     console.log('🔵 API Response:', response.data);

  //     if (response.status === 200 || response.status === 201) {
  //       if (step === 0 && response.data.data?.id) {
  //         const newEmployeeId = response.data.data.id;
  //         setFormData((prevData) => ({
  //           ...prevData,
  //           employee_id: newEmployeeId,
  //         }));
  //         console.log('✅ Employee ID in state:', newEmployeeId);
  //       }

  //       if (step === 4) {
  //         toast.success('Employee created successfully!');
  //         setSuccessMsg("Employee added successfully!");
  //         navigate('/dashboard/employee/list');
  //         return;
  //       }

  //       setStep((prevStep) => prevStep + 1);
  //       setCompletedSteps((prev) => {
  //         const newCompleted = [...prev];
  //         newCompleted[step] = true;
  //         return newCompleted;
  //       });
  //       toast.success(`Step ${step + 1} saved successfully!`);
  //     } else {
  //       console.error('❌ Error submitting data:', response.data);
  //       toast.error('Failed to save data. Please try again.');
  //     }
  //   } catch (error) {
  //     console.error('🚨 API error:', error.response?.data || error);
  //     const errorMessage = error.response?.data?.errors
  //       ? Object.entries(error.response.data.errors)
  //         .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
  //         .join('; ')
  //       : error.response?.data?.error || error.response?.data?.message || 'An unexpected error occurred. Please try again.';
  //     toast.error(errorMessage);
  //   }
  // };

  const handleNext = async (data) => {
    setErrorMsg('');
    setSuccessMsg('');
    const updatedFormData = { ...formData, ...data, employee_id: formData.employee_id };
    setFormData(updatedFormData);

    try {
      const createEndpoints = [
        endpoints.employee.AddBasicDetails,
        endpoints.employee.AddAddressDetails,
        endpoints.employee.AddBankDetails,
        endpoints.employee.AddOfficialInformation,
        endpoints.employee.AddNomineeDetails,
      ];

      const updateEndpoints = [
        endpoints.employee.updateBasicDetails,
        endpoints.employee.updateAddressDetails,
        endpoints.employee.updateBankDetails,
        endpoints.employee.updateOfficialInformation,
        endpoints.employee.updateNomineeDetails,
      ];

      if (step > 0 && !updatedFormData.employee_id) {
        console.error('🚨 Cannot proceed! Missing employee_id for step', step);
        setErrorMsg('Employee ID is missing! Please complete basic profile first.');
        toast.error('Employee ID is missing! Please complete basic profile first.');
        return;
      }

      let payload = updatedFormData;
      let endpoint = createEndpoints[step];
      let method = 'post';

      if (updatedFormData.employee_id && completedSteps[step]) {
        endpoint = updateEndpoints[step].replace(':id', updatedFormData.employee_id);
        method = 'patch';
      }

      if (step === 3) {
        const formDataPayload = new FormData();
        const fieldMap = {
          employee_id: 'employee_id',
          reporting_to: 'reporting_to',
          department_id: 'department_id',
          designation_id: 'designation_id',
          role_id: 'role_id',
          branch_id: 'branch_id',
          level: 'level',
          two_factor: 'two_factor',
          employment_status: 'employment_status',
          profile_photo: 'profile_photo',
          signature: 'signature',
          branches: 'multibranch_id[]',
          remarks: 'remarks',
        };

        const requiredFields = [
          'employee_id',
          'reporting_to',
          'department_id',
          'designation_id',
          'role_id',
          'branch_id',
          'level',
          'two_factor',
          'employment_status',
          'profile_photo',
          'signature',
          'branches',
          'remarks',
        ];

        requiredFields.forEach((key) => {
          const apiKey = fieldMap[key] || key;
          const value = updatedFormData[key];
          if (value !== null && value !== undefined) {
            if (['employee_id', 'reporting_to', 'department_id', 'designation_id', 'role_id', 'branch_id', 'level'].includes(key)) {
              formDataPayload.append(apiKey, parseInt(value, 10).toString());
            } else if (['two_factor', 'employment_status'].includes(key)) {
              formDataPayload.append(apiKey, parseInt(value, 10).toString());
            } else if (key === 'branches' && Array.isArray(value) && value.length > 0) {
              value.forEach((branch_id) => {
                formDataPayload.append('multibranch_id[]', parseInt(branch_id, 10).toString());
              });
              formDataPayload.append('multibranch_id', `[${value.map(v => parseInt(v, 10)).join(',')}]`);
            } else if (['profile_photo', 'signature'].includes(key) && value instanceof File) {
              formDataPayload.append(apiKey, value);
            } else if (['profile_photo', 'signature'].includes(key) && value instanceof FileList && value.length > 0) {
              formDataPayload.append(apiKey, value.item(0));
            } else if (key === 'remarks') {
              formDataPayload.append(apiKey, value || '');
            } else {
              formDataPayload.append(apiKey, value);
            }
          } else if (key === 'remarks') {
            formDataPayload.append(apiKey, '');
          }
        });

        const payloadDebug = {};
        formDataPayload.forEach((value, key) => {
          if (key.startsWith('multibranch_id[]')) {
            payloadDebug[key] = (payloadDebug[key] || []).concat(value);
          } else if (key === 'multibranch_id') {
            payloadDebug[key] = value;
          } else {
            payloadDebug[key] = value instanceof File ? value.name : value;
          }
        });
        console.log('📤 FormData Payload Debug:', payloadDebug);

        payload = formDataPayload;
      }

      console.log(`📤 Sending ${method.toUpperCase()} request to ${endpoint} with data:`, updatedFormData);
      const response = await axiosInstance[method](endpoint, payload);
      console.log('🔵 API Response:', response.data);

      if (response.status === 200 || response.status === 201) {
        if (step === 0 && response.data.data?.id) {
          const newEmployeeId = response.data.data.id;
          setFormData((prevData) => ({
            ...prevData,
            employee_id: newEmployeeId,
          }));
          console.log('✅ Employee ID in state:', newEmployeeId);
        }

        if (step === 4) {
          // toast.success('Employee created successfully!');
          setSuccessMsg('Employee added successfully!');
          navigate('/dashboard/employee/list', { state: { successMsg: 'Employee added successfully!' } });
          return;
        }

        setSuccessMsg(`Step ${step + 1} saved successfully!`);
        setTimeout(() => setSuccessMsg(''), 3000); // Clear after 3 seconds
        setStep((prevStep) => prevStep + 1);
        setCompletedSteps((prev) => {
          const newCompleted = [...prev];
          newCompleted[step] = true;
          return newCompleted;
        });
        toast.success(`Step ${step + 1} saved successfully!`);
      } else {
        console.error('❌ Error submitting data:', response.data);
        setErrorMsg('Failed to save data. Please try again.');
        toast.error('Failed to save data. Please try again.');
      }
    } catch (error) {
      console.error('🚨 API error:', error.response?.data || error);
      const errorMessage = error.response?.data?.errors
        ? Object.entries(error.response.data.errors)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('; ')
        : error.response?.data?.error || error.response?.data?.message || 'An unexpected error occurred. Please try again.';
      setErrorMsg(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handlePrevious = () => setStep((prev) => prev - 1);

  useEffect(() => {
    console.log('✅ Employee ID in state:', formData.employee_id);
  }, [formData.employee_id]);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Add Employee"
        links={[
          { name: 'Dashboard', href: '/dashboard' },
          { name: 'Employee', href: '/dashboard/employee/list' },
          { name: 'New Employee' },
        ]}
      />
      <Card sx={{ mt: 1 }}>
        <Divider />
        <Tabs value={step} variant="fullWidth">
          {['Basic Profile', 'Address', 'Bank Details', 'Official Info', 'Nominee Details'].map((label, index) => (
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
          {step === 0 && <BasicProfileForm onNext={handleNext} formData={formData} fetchBasicProfileData={fetchBasicProfileData} />}
          {step === 1 && <AddressForm onNext={handleNext} onPrevious={handlePrevious} formData={formData} fetchAddressData={fetchAddressData} completedSteps={completedSteps} />}
          {step === 2 && <BankDetailsForm onNext={handleNext} onPrevious={handlePrevious} formData={formData} fetchBankDetailsData={fetchBankDetailsData} completedSteps={completedSteps} />}
          {step === 3 && <OfficialInformationForm onNext={handleNext} onPrevious={handlePrevious} formData={formData} fetchOfficialInfoData={fetchOfficialInfoData} completedSteps={completedSteps} />}
          {step === 4 && <NomineeForm onNext={handleNext} onPrevious={handlePrevious} formData={formData} completedSteps={completedSteps} />}
        </Box>
      </Card>
    </DashboardContent>
  );
}

function BasicProfileForm({ onNext, formData, fetchBasicProfileData }) {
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

  useEffect(() => {
    if (formData.employee_id) {
      const loadBasicProfileData = async () => {
        const fetchedData = await fetchBasicProfileData(formData.employee_id);
        if (fetchedData) {
          methods.reset({
            name: fetchedData.name || '',
            employee_code: fetchedData.employee_code || '',
            email: fetchedData.email || '',
            mobile_number: fetchedData.mobile_number || '',
            dob: fetchedData.dob || '',
            gender: fetchedData.gender || '',
          });
        }
      };
      loadBasicProfileData();
    }
  }, [formData.employee_id, fetchBasicProfileData, methods]);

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

function AddressForm({ onNext, onPrevious, formData, fetchAddressData, completedSteps }) {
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

  useEffect(() => {
    if (formData.employee_id && completedSteps[1]) {
      const loadAddressData = async () => {
        const fetchedData = await fetchAddressData(formData.employee_id);
        if (fetchedData) {
          methods.reset({
            state: fetchedData.state || '',
            district: fetchedData.district || '',
            city: fetchedData.city || '',
            address: fetchedData.address || '',
            pincode: fetchedData.pincode || '',
          });
        }
      };
      loadAddressData();
    }
  }, [formData.employee_id, fetchAddressData, completedSteps, methods]);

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

function BankDetailsForm({ onNext, onPrevious, formData, fetchBankDetailsData, completedSteps }) {
  const methods = useForm({
    resolver: zodResolver(BankSchema),
    defaultValues: {
      bank_name: formData.bank_name || '',
      branch_name: formData.branch_name || '',
      account_number: formData.account_number || '',
      ifsc_code: formData.ifsc_code || '',
    },
  });

  useEffect(() => {
    if (formData.employee_id && completedSteps[2]) {
      const loadBankDetailsData = async () => {
        const fetchedData = await fetchBankDetailsData(formData.employee_id);
        if (fetchedData) {
          methods.reset({
            bank_name: fetchedData.bank_name || '',
            branch_name: fetchedData.branch_name || '',
            account_number: fetchedData.account_number || '',
            ifsc_code: fetchedData.ifsc_code || '',
          });
        }
      };
      loadBankDetailsData();
    }
  }, [formData.employee_id, fetchBankDetailsData, completedSteps, methods]);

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

// function OfficialInformationForm({ onNext, onPrevious, formData, fetchOfficialInfoData, completedSteps }) {
//   const methods = useForm({
//     resolver: zodResolver(OfficialInfoSchema),
//     defaultValues: {
//       reporting_to: formData.reporting_to || '',
//       department_id: formData.department_id || '',
//       designation_id: formData.designation_id || '',
//       role_id: formData.role_id || '',
//       branch_id: formData.branch_id || '',
//       branches: formData.branches || [],
//       level: formData.level || 1,
//       two_factor: formData.two_factor || '1',
//       employment_status: formData.employment_status || '1',
//       profile_photo: formData.profile_photo,
//       signature: formData.signature,
//     },
//   });

//   const [selectAll, setSelectAll] = useState(false);
//   const [isSingleSelect] = useState(false);
//   const [reportingToOptions, setReportingToOptions] = useState([]);
//   const [departmentOptions, setDepartmentOptions] = useState([]);
//   const [designationOptions, setDesignationOptions] = useState([]);
//   const [roleOptions, setRoleOptions] = useState([]);
//   const [sourceBranchOptions, setSourceBranchOptions] = useState([]);
//   const [branchOptions, setBranchOptions] = useState([]);
//   const [errorMsg, setErrorMsg] = useState('');
//   const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);

//   const branches = methods.watch('branches');

//   useEffect(() => {
//     console.log('🔵 Official Information Form mounted with employee_id:', formData.employee_id);
//     if (formData.employee_id && completedSteps[3]) {
//       const loadOfficialInfoData = async () => {
//         const fetchedData = await fetchOfficialInfoData(formData.employee_id);
//         // console.log('🟢 Official Information Form fetched data:', fetchedData);
//         if (fetchedData) {
//           methods.reset({
//             reporting_to: fetchedData.reporting_to?.toString() || '',
//             department_id: fetchedData.department_id?.toString() || '',
//             designation_id: fetchedData.designation_id?.toString() || '',
//             role_id: fetchedData.role_id?.toString() || '',
//             branch_id: fetchedData.branch_id?.toString() || '',
//             branches: fetchedData.branches?.map((id) => id.toString()) || [],
//             level: fetchedData.level || 1,
//             two_factor: fetchedData.two_factor?.toString() || '1',
//             employment_status: fetchedData.employment_status?.toString() || '1',
//             profile_photo: fetchedData.profile_photo || '',
//             signature: fetchedData.signature_url || '',
//           });
//         }
//       };
//       loadOfficialInfoData();
//     }

//   }, [formData.employee_id, fetchOfficialInfoData, completedSteps, methods]);

//   useEffect(() => {
//     const fetchAllDropdowns = async () => {
//       setIsLoadingDropdowns(true);
//       try {
//         const reportingRes = await axiosInstance.get(endpoints.employee.getAllEmployee);
//         if (Array.isArray(reportingRes.data.results)) {
//           setReportingToOptions(
//             reportingRes.data.results.map((r) => ({
//               label: r.name,
//               value: r.id.toString(),
//             }))
//           );
//         } else {
//           console.error('ReportingTo API response is not an array:', reportingRes.data);
//           setErrorMsg('Failed to load Reporting To options.');
//         }

//         const deptRes = await axiosInstance.get(endpoints.department.GetAllDepartment);
//         if (Array.isArray(deptRes.data.results)) {
//           setDepartmentOptions(
//             deptRes.data.results.map((d) => ({
//               label: d.department_name,
//               value: d.id.toString(),
//             }))
//           );
//         } else {
//           console.error('Department API response is not an array:', deptRes.data);
//           setErrorMsg('Failed to load Department options.');
//         }

//         const desgRes = await axiosInstance.get(endpoints.designation.GetAllDesignation);
//         if (Array.isArray(desgRes.data.results)) {
//           setDesignationOptions(
//             desgRes.data.results.map((d) => ({
//               label: d.designation_name,
//               value: d.id.toString(),
//             }))
//           );
//         } else {
//           console.error('Designation API response is not an array:', desgRes.data);
//           setErrorMsg('Failed to load Designation options.');
//         }

//         const roleRes = await axiosInstance.get(endpoints.role.GetAllRole);
//         if (Array.isArray(roleRes.data.results)) {
//           setRoleOptions(
//             roleRes.data.results.map((r) => ({
//               label: r.role_name,
//               value: r.id.toString(),
//             }))
//           );
//         } else {
//           console.error('Role API response is not an array:', roleRes.data);
//           setErrorMsg('Failed to load Role options.');
//         }

//         const branchRes = await axiosInstance.get(endpoints.branch.GetAllbranch);
//         if (Array.isArray(branchRes.data.results)) {
//           const options = branchRes.data.results.map((b) => ({
//             label: b.branch_name,
//             value: b.id.toString(),
//           }));
//           setSourceBranchOptions(options);
//           setBranchOptions(options.map((b) => b.value));
//         } else {
//           console.error('Branch API response is not an array:', branchRes.data);
//           setErrorMsg('Failed to load Branch options.');
//         }
//       } catch (error) {
//         console.error('Dropdown fetch failed:', error);
//         setErrorMsg('Failed to fetch dropdown data. Please try again.');
//       } finally {
//         setIsLoadingDropdowns(false);
//       }
//     };

//     fetchAllDropdowns();
//   }, [methods]);

//   useEffect(() => {
//     setSelectAll(branches?.length > 0 && branches.length === branchOptions.length);
//   }, [branches, branchOptions.length]);

//   const handleSelectAll = (event) => {
//     const checked = event.target.checked;
//     setSelectAll(checked);
//     methods.setValue('branches', checked ? branchOptions : [], { shouldValidate: true });
//   };

//   const handleBranchChange = (branch) => {
//     const currentBranches = branches || [];
//     const isSelected = currentBranches.includes(branch);

//     if (isSingleSelect) {
//       methods.setValue('branches', isSelected ? [] : [branch], { shouldValidate: true });
//     } else {
//       const newBranches = isSelected
//         ? currentBranches.filter((item) => item !== branch)
//         : [...currentBranches, branch];
//       methods.setValue('branches', newBranches, { shouldValidate: true });
//     }
//   };

//   const handleRemoveBranch = (branch) => {
//     const currentBranches = branches || [];
//     const newBranches = currentBranches.filter((item) => item !== branch);
//     methods.setValue('branches', newBranches, { shouldValidate: true });
//   };

//   const handleRemoveFile = useCallback(() => {
//     methods.setValue('profile_photo', { shouldValidate: true });
//   }, [methods]);

//   const handleRemoveFile1 = useCallback(() => {
//     methods.setValue('signature', null, { shouldValidate: true });
//   }, [methods]);

//   const handleSubmit = (data) => {
//     console.log('🟡 Form Data on Submit:', data);
//     onNext(data);
//   };

//   return (
//     <Form methods={methods} onSubmit={methods.handleSubmit(handleSubmit)}>
//       {errorMsg && (
//         <Typography color="error" sx={{ mt: 2 }}>
//           {errorMsg}
//         </Typography>
//       )}
//       {isLoadingDropdowns && (
//         <Typography sx={{ mt: 2 }}>Loading dropdown options...</Typography>
//       )}
//       <Grid container spacing={2}>
//         <Grid item xs={6}>
//           <TextField
//             select
//             label="Reporting To"
//             fullWidth
//             value={methods.watch('reporting_to') || ''}
//             onChange={(e) => methods.setValue('reporting_to', e.target.value, { shouldValidate: true })}
//             error={!!methods.formState.errors.reporting_to}
//             helperText={methods.formState.errors.reporting_to?.message || 'Please select a reporting manager'}
//             disabled={reportingToOptions.length === 0}
//           >
//             <MenuItem value="" disabled>
//               Select Reporting To
//             </MenuItem>
//             {reportingToOptions.map((item) => (
//               <MenuItem key={item.value} value={item.value}>
//                 {item.label}
//               </MenuItem>
//             ))}
//           </TextField>
//         </Grid>
//         <Grid item xs={6}>
//           <TextField
//             select
//             label="Department"
//             fullWidth
//             value={methods.watch('department_id') || ''}
//             onChange={(e) => methods.setValue('department_id', e.target.value, { shouldValidate: true })}
//             error={!!methods.formState.errors.department_id}
//             helperText={methods.formState.errors.department_id?.message || 'Please select a department'}
//             disabled={departmentOptions.length === 0}
//           >
//             <MenuItem value="" disabled>
//               Select Department
//             </MenuItem>
//             {departmentOptions.map((item) => (
//               <MenuItem key={item.value} value={item.value}>
//                 {item.label}
//               </MenuItem>
//             ))}
//           </TextField>
//         </Grid>
//         <Grid item xs={6}>
//           <TextField
//             select
//             label="Designation"
//             fullWidth
//             value={methods.watch('designation_id') || ''}
//             onChange={(e) => methods.setValue('designation_id', e.target.value, { shouldValidate: true })}
//             error={!!methods.formState.errors.designation_id}
//             helperText={methods.formState.errors.designation_id?.message || 'Please select a designation'}
//             disabled={designationOptions.length === 0}
//           >
//             <MenuItem value="" disabled>
//               Select Designation
//             </MenuItem>
//             {designationOptions.map((item) => (
//               <MenuItem key={item.value} value={item.value}>
//                 {item.label}
//               </MenuItem>
//             ))}
//           </TextField>
//         </Grid>
//         <Grid item xs={6}>
//           <TextField
//             select
//             label="Role"
//             fullWidth
//             value={methods.watch('role_id') || ''}
//             onChange={(e) => methods.setValue('role_id', e.target.value, { shouldValidate: true })}
//             error={!!methods.formState.errors.role_id}
//             helperText={methods.formState.errors.role_id?.message || 'Please select a role'}
//             disabled={roleOptions.length === 0}
//           >
//             <MenuItem value="" disabled>
//               Select Role
//             </MenuItem>
//             {roleOptions.map((item) => (
//               <MenuItem key={item.value} value={item.value}>
//                 {item.label}
//               </MenuItem>
//             ))}
//           </TextField>
//         </Grid>
//         <Grid item xs={6}>
//           <TextField
//             select
//             label="Source Branch"
//             fullWidth
//             value={methods.watch('branch_id') || ''}
//             onChange={(e) => methods.setValue('branch_id', e.target.value, { shouldValidate: true })}
//             error={!!methods.formState.errors.branch_id}
//             helperText={methods.formState.errors.branch_id?.message || 'Please select a source branch'}
//             disabled={sourceBranchOptions.length === 0}
//           >
//             <MenuItem value="" disabled>
//               Select Source Branch
//             </MenuItem>
//             {sourceBranchOptions.map((item) => (
//               <MenuItem key={item.value} value={item.value}>
//                 {item.label}
//               </MenuItem>
//             ))}
//           </TextField>
//         </Grid>
//         <Grid item xs={6}>
//           <TextField
//             select
//             label="Level"
//             fullWidth
//             value={methods.watch('level') || 1}
//             onChange={(e) => methods.setValue('level', parseInt(e.target.value, 10), { shouldValidate: true })}
//             error={!!methods.formState.errors.level}
//             helperText={methods.formState.errors.level?.message || 'Please select a level'}
//           >
//             <MenuItem value={1}>Level 1</MenuItem>
//             <MenuItem value={2}>Level 2</MenuItem>
//             <MenuItem value={3}>Level 3</MenuItem>
//             <MenuItem value={4}>Level 4</MenuItem>
//           </TextField>
//         </Grid>

//         <Grid item xs={12}>
//           <FormControl fullWidth>
//             <FormLabel>Branches</FormLabel>
//             <Select
//               multiple={!isSingleSelect}
//               value={branches || []}
//               onChange={(e) => methods.setValue('branches', e.target.value, { shouldValidate: true })}
//               sx={{
//                 height: '100px',
//                 overflowY: 'auto',
//               }}
//               renderValue={(selected) => (
//                 <Box
//                   sx={{
//                     display: 'flex',
//                     flexWrap: 'wrap',
//                     gap: 0.5,
//                     maxHeight: 150,
//                     overflow: 'auto',
//                   }}
//                 >
//                   {selected.slice(0, 5).map((value) => (
//                     <Chip
//                       key={value}
//                       label={sourceBranchOptions.find((opt) => opt.value === value)?.label || value}
//                       onMouseDown={(event) => event.stopPropagation()}
//                       onDelete={() => handleRemoveBranch(value)}
//                     />
//                   ))}
//                   {selected.length > 5 && <Chip label={`+${selected.length - 5} more`} />}
//                 </Box>
//               )}
//               MenuProps={{
//                 PaperProps: {
//                   style: {
//                     maxHeight: 200,
//                     width: 250,
//                   },
//                 },
//               }}
//             >
//               <MenuItem>
//                 <Checkbox checked={selectAll} onChange={handleSelectAll} />
//                 <ListItemText primary="Select All" />
//               </MenuItem>
//               {sourceBranchOptions.map((branch) => (
//                 <MenuItem key={branch.value} value={branch.value}>
//                   <Checkbox
//                     checked={branches?.includes(branch.value) || false}
//                     onChange={() => handleBranchChange(branch.value)}
//                   />
//                   <ListItemText primary={branch.label} />
//                 </MenuItem>
//               ))}
//             </Select>
//           </FormControl>
//         </Grid>
//         <Grid item xs={6}>
//           <FormControl>
//             <FormLabel>Two Factor Authentication</FormLabel>
//             <RadioGroup
//               row
//               value={methods.watch('two_factor') || '1'}
//               onChange={(e) => methods.setValue('two_factor', e.target.value, { shouldValidate: true })}
//             >
//               <FormControlLabel value="1" control={<Radio />} label="Yes" />
//               <FormControlLabel value="0" control={<Radio />} label="No" />
//             </RadioGroup>
//           </FormControl>
//         </Grid>
//         <Grid item xs={6}>
//           <TextField
//             select
//             label="Employment Status"
//             fullWidth
//             value={methods.watch('employment_status') || '1'}
//             onChange={(e) => methods.setValue('employment_status', e.target.value, { shouldValidate: true })}
//             error={!!methods.formState.errors.employment_status}
//             helperText={methods.formState.errors.employment_status?.message || 'Please select employment status'}
//           >
//             <MenuItem value="1">Active</MenuItem>
//             <MenuItem value="0">Deactive</MenuItem>
//             <MenuItem value="2">Terminate</MenuItem>
//           </TextField>
//         </Grid>
//         <Grid item xs={6}>
//           <Typography variant="subtitle2">Profile Photo</Typography>
//           {formData.profile_photo_url && (
//             <Box sx={{ mb: 1 }}>
//               <img src={formData.profile_photo_url} alt="Profile" style={{ maxWidth: '200px', maxHeight: '200px' }} />
//             </Box>
//           )}
//           <Field.Upload name="profile_photo" maxSize={3145728} onDelete={handleRemoveFile} />
//         </Grid>
//         <Grid item xs={6}>
//           <Typography variant="subtitle2">Signature</Typography>
//           {formData.signature_url && (
//             <Box sx={{ mb: 1 }}>
//               <img src={formData.signature_url} alt="Signature" style={{ maxWidth: '100px', maxHeight: '100px' }} />
//             </Box>
//           )}
//           <Field.Upload name="signature" maxSize={3145728} onDelete={handleRemoveFile1} />
//         </Grid>

//       </Grid>
//       <Box mt={2} textAlign="right">
//         <LoadingButton onClick={onPrevious} variant="outlined" sx={{ mr: 2 }}>
//           Previous
//         </LoadingButton>
//         <LoadingButton
//           type="submit"
//           variant="contained"
//           disabled={
//             isLoadingDropdowns ||
//             reportingToOptions.length === 0 ||
//             departmentOptions.length === 0 ||
//             designationOptions.length === 0 ||
//             roleOptions.length === 0 ||
//             sourceBranchOptions.length === 0 ||
//             !methods.watch('reporting_to') ||
//             !methods.watch('department_id') ||
//             !methods.watch('designation_id') ||
//             !methods.watch('role_id') ||
//             !methods.watch('branch_id') ||
//             !methods.watch('level') ||
//             !methods.watch('employment_status')
//           }
//         >
//           Save & Next
//         </LoadingButton>
//       </Box>
//     </Form>
//   );
// }

function OfficialInformationForm({ onNext, onPrevious, formData, fetchOfficialInfoData, completedSteps }) {
  const methods = useForm({
    resolver: zodResolver(OfficialInfoSchema),
    defaultValues: {
      reporting_to: formData.reporting_to || '',
      department_id: formData.department_id || '',
      designation_id: formData.designation_id || '',
      role_id: formData.role_id || '',
      branch_id: formData.branch_id || '',
      branches: formData.branches || [],
      level: formData.level || 1,
      two_factor: formData.two_factor || '1',
      employment_status: formData.employment_status || '1',
      profile_photo: formData.profile_photo || null,
      signature: formData.signature || null,
      remarks: formData.remarks || '',
    },
  });

  const [selectAll, setSelectAll] = useState(false);
  const [isSingleSelect] = useState(false);
  const [reportingToOptions, setReportingToOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [designationOptions, setDesignationOptions] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [sourceBranchOptions, setSourceBranchOptions] = useState([]);
  const [branchOptions, setBranchOptions] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);

  const branches = methods.watch('branches');
  const employmentStatus = methods.watch('employment_status');

  // useEffect(() => {
  //   console.log('🔵 Official Information Form mounted with employee_id:', formData.employee_id);
  //   if (formData.employee_id && completedSteps[3]) {
  //     const loadOfficialInfoData = async () => {
  //       const fetchedData = await fetchOfficialInfoData(formData.employee_id);
  //       if (fetchedData) {
  //         methods.reset({
  //           reporting_to: fetchedData.reporting_to?.toString() || '',
  //           department_id: fetchedData.department_id?.toString() || '',
  //           designation_id: fetchedData.designation_id?.toString() || '',
  //           role_id: fetchedData.role_id?.toString() || '',
  //           branch_id: fetchedData.branch_id?.toString() || '',
  //           branches: fetchedData.branches?.map((id) => id.toString()) || [],
  //           level: fetchedData.level || 1,
  //           two_factor: fetchedData.two_factor?.toString() || '1',
  //           employment_status: fetchedData.employment_status?.toString() || '1',
  //           profile_photo: null,
  //           signature: null,
  //           remark: fetchedData.remark || '',
  //         });
  //       }
  //     };
  //     loadOfficialInfoData();
  //   }
  // }, [formData.employee_id, fetchOfficialInfoData, completedSteps, methods]);

  useEffect(() => {
    console.log('🔵 Official Information Form mounted with employee_id:', formData.employee_id);
    if (formData.employee_id && completedSteps[3]) {
      const loadOfficialInfoData = async () => {
        const fetchedData = await fetchOfficialInfoData(formData.employee_id);
        if (fetchedData) {
          methods.reset({
            reporting_to: fetchedData.reporting_to?.toString() || '',
            department_id: fetchedData.department_id?.toString() || '',
            designation_id: fetchedData.designation_id?.toString() || '',
            role_id: fetchedData.role_id?.toString() || '',
            branch_id: fetchedData.branch_id?.toString() || '',
            branches: fetchedData.branches?.map((id) => id.toString()) || [],
            level: fetchedData.level || 1,
            two_factor: fetchedData.two_factor?.toString() || '1',
            employment_status: ['1', '0', '2'].includes(fetchedData.employment_status?.toString())
              ? fetchedData.employment_status.toString()
              : '1',
            profile_photo: null,
            signature: null,
            remarks: fetchedData.remarks || '',
          });
        }
      };
      loadOfficialInfoData();
    }
  }, [formData.employee_id, fetchOfficialInfoData, completedSteps, methods]);

  useEffect(() => {
    const fetchAllDropdowns = async () => {
      setIsLoadingDropdowns(true);
      try {
        const reportingRes = await axiosInstance.get(endpoints.employee.getAllEmployee);
        if (Array.isArray(reportingRes.data.results)) {
          setReportingToOptions(
            reportingRes.data.results.map((r) => ({
              label: r.name,
              value: r.id.toString(),
            }))
          );
        } else {
          console.error('ReportingTo API response is not an array:', reportingRes.data);
          setErrorMsg('Failed to load Reporting To options.');
        }

        const deptRes = await axiosInstance.get(endpoints.department.GetAllDepartment);
        if (Array.isArray(deptRes.data.results)) {
          setDepartmentOptions(
            deptRes.data.results.map((d) => ({
              label: d.department_name,
              value: d.id.toString(),
            }))
          );
        } else {
          console.error('Department API response is not an array:', deptRes.data);
          setErrorMsg('Failed to load Department options.');
        }

        const desgRes = await axiosInstance.get(endpoints.designation.GetAllDesignation);
        if (Array.isArray(desgRes.data.results)) {
          setDesignationOptions(
            desgRes.data.results.map((d) => ({
              label: d.designation_name,
              value: d.id.toString(),
            }))
          );
        } else {
          console.error('Designation API response is not an array:', desgRes.data);
          setErrorMsg('Failed to load Designation options.');
        }

        const roleRes = await axiosInstance.get(endpoints.role.GetAllRole);
        if (Array.isArray(roleRes.data.results)) {
          setRoleOptions(
            roleRes.data.results.map((r) => ({
              label: r.role_name,
              value: r.id.toString(),
            }))
          );
        } else {
          console.error('Role API response is not an array:', roleRes.data);
          setErrorMsg('Failed to load Role options.');
        }

        const branchRes = await axiosInstance.get(endpoints.branch.GetAllbranch);
        if (Array.isArray(branchRes.data.results)) {
          const options = branchRes.data.results.map((b) => ({
            label: b.branch_name,
            value: b.id.toString(),
          }));
          setSourceBranchOptions(options);
          setBranchOptions(options.map((b) => b.value));
        } else {
          console.error('Branch API response is not an array:', branchRes.data);
          setErrorMsg('Failed to load Branch options.');
        }
      } catch (error) {
        console.error('Dropdown fetch failed:', error);
        setErrorMsg('Failed to fetch dropdown data. Please try again.');
      } finally {
        setIsLoadingDropdowns(false);
      }
    };

    fetchAllDropdowns();
  }, []);

  useEffect(() => {
    setSelectAll(branches?.length > 0 && branches.length === branchOptions.length);
  }, [branches, branchOptions.length]);

  const handleSelectAll = (event) => {
    const { checked } = event.target;
    setSelectAll(checked);
    methods.setValue('branches', checked ? branchOptions : [], { shouldValidate: true });
  };

  const handleBranchChange = (branch) => {
    const currentBranches = branches || [];
    const isSelected = currentBranches.includes(branch);

    if (isSingleSelect) {
      methods.setValue('branches', isSelected ? [] : [branch], { shouldValidate: true });
    } else {
      const newBranches = isSelected
        ? currentBranches.filter((item) => item !== branch)
        : [...currentBranches, branch];
      methods.setValue('branches', newBranches, { shouldValidate: true });
    }
  };

  const handleRemoveBranch = (branch) => {
    const currentBranches = branches || [];
    const newBranches = currentBranches.filter((item) => item !== branch);
    methods.setValue('branches', newBranches, { shouldValidate: true });
  };

  const handleRemoveFile = useCallback(() => {
    methods.setValue('profile_photo', null, { shouldValidate: true });
  }, [methods]);

  const handleRemoveFile1 = useCallback(() => {
    methods.setValue('signature', null, { shouldValidate: true });
  }, [methods]);

  const handleSubmit = (data) => {
    console.log('🟡 Form Data on Submit:', data);
    onNext(data);
  };

  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(handleSubmit)}>
      {errorMsg && (
        <Typography color="error" sx={{ mt: 2 }}>
          {errorMsg}
        </Typography>
      )}
      {isLoadingDropdowns && (
        <Typography sx={{ mt: 2 }}>Loading dropdown options...</Typography>
      )}
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <TextField
            select
            label="Reporting To"
            fullWidth
            value={methods.watch('reporting_to') || ''}
            onChange={(e) => methods.setValue('reporting_to', e.target.value, { shouldValidate: true })}
            error={!!methods.formState.errors.reporting_to}
            helperText={methods.formState.errors.reporting_to?.message || 'Please select a reporting manager'}
            disabled={reportingToOptions.length === 0}
          >
            <MenuItem value="" disabled>
              Select Reporting To
            </MenuItem>
            {reportingToOptions.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="Department"
            fullWidth
            value={methods.watch('department_id') || ''}
            onChange={(e) => methods.setValue('department_id', e.target.value, { shouldValidate: true })}
            error={!!methods.formState.errors.department_id}
            helperText={methods.formState.errors.department_id?.message || 'Please select a department'}
            disabled={departmentOptions.length === 0}
          >
            <MenuItem value="" disabled>
              Select Department
            </MenuItem>
            {departmentOptions.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="Designation"
            fullWidth
            value={methods.watch('designation_id') || ''}
            onChange={(e) => methods.setValue('designation_id', e.target.value, { shouldValidate: true })}
            error={!!methods.formState.errors.designation_id}
            helperText={methods.formState.errors.designation_id?.message || 'Please select a designation'}
            disabled={designationOptions.length === 0}
          >
            <MenuItem value="" disabled>
              Select Designation
            </MenuItem>
            {designationOptions.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="Role"
            fullWidth
            value={methods.watch('role_id') || ''}
            onChange={(e) => methods.setValue('role_id', e.target.value, { shouldValidate: true })}
            error={!!methods.formState.errors.role_id}
            helperText={methods.formState.errors.role_id?.message || 'Please select a role'}
            disabled={roleOptions.length === 0}
          >
            <MenuItem value="" disabled>
              Select Role
            </MenuItem>
            {roleOptions.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="Source Branch"
            fullWidth
            value={methods.watch('branch_id') || ''}
            onChange={(e) => methods.setValue('branch_id', e.target.value, { shouldValidate: true })}
            error={!!methods.formState.errors.branch_id}
            helperText={methods.formState.errors.branch_id?.message || 'Please select a source branch'}
            disabled={sourceBranchOptions.length === 0}
          >
            <MenuItem value="" disabled>
              Select Source Branch
            </MenuItem>
            {sourceBranchOptions.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="Level"
            fullWidth
            value={methods.watch('level') || 1}
            onChange={(e) => methods.setValue('level', parseInt(e.target.value, 10), { shouldValidate: true })}
            error={!!methods.formState.errors.level}
            helperText={methods.formState.errors.level?.message || 'Please select a level'}
          >
            <MenuItem value={1}>Level 1</MenuItem>
            <MenuItem value={2}>Level 2</MenuItem>
            <MenuItem value={3}>Level 3</MenuItem>
            <MenuItem value={4}>Level 4</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12}>
          <FormControl fullWidth>
            <FormLabel>Branches</FormLabel>
            <Select
              multiple={!isSingleSelect}
              value={branches || []}
              onChange={(e) => methods.setValue('branches', e.target.value, { shouldValidate: true })}
              sx={{
                height: '100px',
                overflowY: 'auto',
              }}
              renderValue={(selected) => (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.5,
                    maxHeight: 150,
                    overflow: 'auto',
                  }}
                >
                  {selected.slice(0, 5).map((value) => (
                    <Chip
                      key={value}
                      label={sourceBranchOptions.find((opt) => opt.value === value)?.label || value}
                      onMouseDown={(event) => event.stopPropagation()}
                      onDelete={() => handleRemoveBranch(value)}
                    />
                  ))}
                  {selected.length > 5 && <Chip label={`+${selected.length - 5} more`} />}
                </Box>
              )}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 200,
                    width: 250,
                  },
                },
              }}
            >
              <MenuItem>
                <Checkbox checked={selectAll} onChange={handleSelectAll} />
                <ListItemText primary="Select All" />
              </MenuItem>
              {sourceBranchOptions.map((branch) => (
                <MenuItem key={branch.value} value={branch.value}>
                  <Checkbox
                    checked={branches?.includes(branch.value) || false}
                    onChange={() => handleBranchChange(branch.value)}
                  />
                  <ListItemText primary={branch.label} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <FormControl>
            <FormLabel>Two Factor Authentication</FormLabel>
            <RadioGroup
              row
              value={methods.watch('two_factor') || '1'}
              onChange={(e) => methods.setValue('two_factor', e.target.value, { shouldValidate: true })}
            >
              <FormControlLabel value="1" control={<Radio />} label="Yes" />
              <FormControlLabel value="0" control={<Radio />} label="No" />
            </RadioGroup>
          </FormControl>
        </Grid>
        <Grid item xs={6}>
          <TextField
            select
            label="Employment Status"
            fullWidth
            value={methods.watch('employment_status') || '1'}
            onChange={(e) => methods.setValue('employment_status', e.target.value, { shouldValidate: true })}
            error={!!methods.formState.errors.employment_status}
            helperText={methods.formState.errors.employment_status?.message || 'Please select employment status'}
          >
            <MenuItem value="1">Active</MenuItem>
            <MenuItem value="0">Deactive</MenuItem>
            <MenuItem value="2">Terminate</MenuItem>
          </TextField>
        </Grid>
        {['0', '2'].includes(employmentStatus) && (
          <Grid item xs={12}>
            <TextField
              label="Remarks"
              fullWidth
              multiline
              rows={3}
              error={!!methods.formState.errors.remarks}
              helperText={methods.formState.errors.remarks?.message || 'Please provide a remarks for deactivation or termination'}
              {...methods.register('remarks')}
            />
          </Grid>
        )}
        <Grid item xs={6}>
          <Typography variant="subtitle2">Profile Photo</Typography>
          {formData.profile_photo_url && (
            <Box sx={{ mb: 1 }}>
              <img src={formData.profile_photo_url} alt="Profile" style={{ maxWidth: '200px', maxHeight: '200px' }} />
            </Box>
          )}
          <Field.Upload name="profile_photo" maxSize={3145728} onDelete={handleRemoveFile} />
        </Grid>
        <Grid item xs={6}>
          <Typography variant="subtitle2">Signature</Typography>
          {formData.signature_url && (
            <Box sx={{ mb: 1 }}>
              <img src={formData.signature_url} alt="Signature" style={{ maxWidth: '100px', maxHeight: '100px' }} />
            </Box>
          )}
          <Field.Upload name="signature" maxSize={3145728} onDelete={handleRemoveFile1} />
        </Grid>
      </Grid>
      <Box mt={2} textAlign="right">
        <LoadingButton onClick={onPrevious} variant="outlined" sx={{ mr: 2 }}>
          Previous
        </LoadingButton>
        <LoadingButton
          type="submit"
          variant="contained"
          disabled={
            isLoadingDropdowns ||
            reportingToOptions.length === 0 ||
            departmentOptions.length === 0 ||
            designationOptions.length === 0 ||
            roleOptions.length === 0 ||
            sourceBranchOptions.length === 0 ||
            !methods.watch('reporting_to') ||
            !methods.watch('department_id') ||
            !methods.watch('designation_id') ||
            !methods.watch('role_id') ||
            !methods.watch('branch_id') ||
            !methods.watch('level') ||
            !methods.watch('employment_status') ||
            (['0', '2'].includes(methods.watch('employment_status')) && !methods.watch('remarks'))
          }
        >
          Save & Next
        </LoadingButton>
      </Box>
    </Form>
  );
}

function NomineeForm({ onNext, onPrevious, formData, completedSteps }) {
  const methods = useForm({
    resolver: zodResolver(NomineeSchema),
    defaultValues: {
      nominee_name: '',
      nominee_relation: '',
      nominee_mobile: '',
      nominee_email: '',
      nominee_address: '',
    },
  });

  useEffect(() => {
    if (formData.employee_id && completedSteps[4]) {
      const loadNomineeData = async () => {
        try {
          const response = await axiosInstance.get(endpoints.employee.getNomineeDetailsById(formData.employee_id));
          console.log('🔵 Fetched Nominee Data:', response.data);
          if (response.status === 200 && response.data.data) {
            const fetchedData = response.data.data;
            methods.reset({
              nominee_name: fetchedData.nominee_name || '',
              nominee_relation: fetchedData.nominee_relation || '',
              nominee_mobile: fetchedData.nominee_mobile || '',
              nominee_email: fetchedData.nominee_email || '',
              nominee_address: fetchedData.nominee_address || '',
            });
          }
        } catch (error) {
          console.error('🚨 Error fetching Nominee data:', error.response?.data || error);
          toast.error('Failed to fetch Nominee data. Please try again.');
        }
      };
      loadNomineeData();
    }
  }, [formData.employee_id, completedSteps, methods]);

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
                const charCode = event.which || event.keyCode;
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