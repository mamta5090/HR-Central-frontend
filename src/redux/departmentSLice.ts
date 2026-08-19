import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  departments: [],
  selectedDepartment: null,
  loading: false,
  error: null,
};

const departmentSlice = createSlice({
  name: "departments",

  initialState,

  reducers: {
    setDepartments: (state, action) => {
      state.departments = action.payload;
    },

    addDepartment: (state, action) => {
      state.departments.push(action.payload);
    },

    updateDepartment: (state, action) => {
      const index = state.departments.findIndex(
        (department) => department.id === action.payload.id
      );

      if (index !== -1) {
        state.departments[index] = action.payload;
      }
    },

    deleteDepartment: (state, action) => {
      state.departments = state.departments.filter(
        (department) => department.id !== action.payload
      );
    },

    setSelectedDepartment: (state, action) => {
      state.selectedDepartment = action.payload;
    },

    setDepartmentLoading: (state, action) => {
      state.loading = action.payload;
    },

    setDepartmentError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  setSelectedDepartment,
  setDepartmentLoading,
  setDepartmentError,
} = departmentSlice.actions;

export default departmentSlice.reducer;