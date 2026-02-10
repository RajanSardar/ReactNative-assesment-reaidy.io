import { createSlice } from '@reduxjs/toolkit';

const boardSlice = createSlice({
  name: 'board',
  initialState: {
    paths: [],
  },
  reducers: {
    // Used when re-joining a room to load MongoDB data
    setPaths: (state, action) => {
      state.paths = action.payload;
    },
    // Used for real-time sync
    addRemotePath: (state, action) => {
      state.paths.push(action.payload);
    },
    // This is the one preventing the "Leave" crash
    clearPaths: (state) => {
      state.paths = [];
    },
  },
});

export const { setPaths, addRemotePath, clearPaths } = boardSlice.actions;
export default boardSlice.reducer;