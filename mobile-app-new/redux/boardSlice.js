import { createSlice } from '@reduxjs/toolkit';

const boardSlice = createSlice({
  name: 'board',
  initialState: {
    paths: [], // Array of SVG path strings
  },
  reducers: {
    // 1. REPLACEMENT: Used for Room Switching & Initial Persistence Load
    setPaths: (state, action) => {
      // action.payload should be an array of strings from MongoDB Atlas
      state.paths = action.payload; 
    },

    // 2. ADDITION: Used for Real-time Sync & local drawing
    addRemotePath: (state, action) => {
      // action.payload is a single SVG path string
      state.paths.push(action.payload);
    },

    // 3. CLEANUP: Optional helper to clear the board manually
    clearBoard: (state) => {
      state.paths = [];
    },
  },
});

export const { setPaths, addRemotePath, clearBoard } = boardSlice.actions;
export default boardSlice.reducer;