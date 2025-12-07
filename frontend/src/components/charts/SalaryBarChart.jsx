import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SalaryBarChart = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="department" />
        <YAxis tickFormatter={(value) => `$${value.toLocaleString()}`} />
        <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Salary']} />
        <Legend />
        <Bar dataKey="averageSalary" name="Average Salary" fill="#8884d8" />
        <Bar dataKey="maxSalary" name="Max Salary" fill="#82ca9d" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default SalaryBarChart;