import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { Student } from './models/Student.js';

export async function seedDemoData() {
  const adminEmail = 'admin@shikshatrack.gov';

  const existingUsers = await User.countDocuments();
  if (existingUsers === 0) {
    const adminHash = await bcrypt.hash('Admin@123', 10);

    await User.create([
      {
        email: adminEmail,
        name: 'Admin',
        role: 'admin',
        passwordHash: adminHash,
      },
    ]);
  }

  const existingStudents = await Student.countDocuments();
  if (existingStudents === 0) {
    await Student.create([
      { name: 'Aarav', className: 'Class 1', rollNo: 1 },
      { name: 'Diya', className: 'Class 1', rollNo: 2 },
      { name: 'Ishaan', className: 'Class 2', rollNo: 1 },
      { name: 'Meera', className: 'Class 2', rollNo: 2 },
      { name: 'Kabir', className: 'Class 3', rollNo: 1 },
      { name: 'Saanvi', className: 'Class 3', rollNo: 2 },
    ]);
  }
}
