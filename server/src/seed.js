import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { User } from './models/User.js';
import { Complaint } from './models/Complaint.js';
import { LostFoundItem } from './models/LostFoundItem.js';
import { Notification } from './models/Notification.js';
import { connectDB } from './config/db.js';

dotenv.config();

export const seedDatabase = async (auto = false) => {
  try {
    if (!mongoose.connection.readyState) {
      await connectDB();
    }

    if (auto) {
      const count = await User.countDocuments();
      if (count > 0) {
        return; // Already seeded
      }
      console.log('🌱 Database is empty in dev mode. Auto-seeding initial demo records...');
    } else {
      console.log('Clearing existing database collections...');
      await Promise.all([
        User.deleteMany({}),
        Complaint.deleteMany({}),
        LostFoundItem.deleteMany({}),
        Notification.deleteMany({}),
      ]);
    }

    console.log('Seeding Users...');
    // Note: User.pre('save') will hash the passwords automatically
    const admin = await User.create({
      name: 'Dr. Arthur Vance',
      email: 'admin@campus.edu',
      password: 'Password@123',
      role: 'admin',
      department: 'Campus Administration',
      phone: '+1 555-0199',
    });

    const staff1 = await User.create({
      name: 'Rajesh Sharma',
      email: 'staff.rajesh@campus.edu',
      password: 'Password@123',
      role: 'staff',
      department: 'Electrical & Facilities',
      phone: '+1 555-0144',
    });

    const staff2 = await User.create({
      name: 'Elena Rostova',
      email: 'staff.elena@campus.edu',
      password: 'Password@123',
      role: 'staff',
      department: 'Civil & Cleaning Maintenance',
      phone: '+1 555-0177',
    });

    const student1 = await User.create({
      name: 'Alex Rivera',
      email: 'student.alex@campus.edu',
      password: 'Password@123',
      role: 'student',
      studentId: 'STU-2024-001',
      department: 'Computer Science & Engineering',
      phone: '+1 555-0101',
    });

    const student2 = await User.create({
      name: 'Priya Patel',
      email: 'student.priya@campus.edu',
      password: 'Password@123',
      role: 'student',
      studentId: 'STU-2024-042',
      department: 'Mechanical Engineering',
      phone: '+1 555-0102',
    });

    console.log('Seeding Complaints with realistic status histories and resolution times...');
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const hour = 60 * 60 * 1000;

    const complaintsData = [
      {
        complaintId: 'CMP-10492',
        title: 'Projector ceiling mount flickering and power cutting off',
        description: 'During the CS302 lecture, the overhead Epson projector was constantly flickering and shut down twice. Needs cable or power ballast replacement.',
        category: 'Classroom',
        location: 'Engineering Block B',
        roomNumber: 'Lecture Hall 204',
        priority: 'High',
        status: 'In Progress',
        reporter: student1._id,
        assignedTo: staff1._id,
        createdAt: new Date(now - 2 * day),
        updatedAt: new Date(now - 1 * day),
        isRepeatedIssue: true,
        repeatCount: 2,
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: student1._id,
            changedByName: student1.name,
            changedAt: new Date(now - 2 * day),
            reasonOrNote: 'Initial submission by student',
          },
          {
            status: 'In Progress',
            changedBy: staff1._id,
            changedByName: staff1.name,
            changedAt: new Date(now - 1 * day),
            reasonOrNote: 'Technician dispatched with replacement HDMI cable and fuse unit.',
          },
        ],
      },
      {
        complaintId: 'CMP-10493',
        title: 'Water tap leaking heavily under sink basin',
        description: 'Persistent water leakage causing puddles near the main washroom entrance on the 1st floor.',
        category: 'Plumbing',
        location: 'Science Complex',
        roomNumber: 'Restroom 102',
        priority: 'Medium',
        status: 'Resolved',
        reporter: student2._id,
        assignedTo: staff2._id,
        createdAt: new Date(now - 5 * day),
        resolvedAt: new Date(now - 4 * day + 6 * hour), // ~30 hours to resolve
        updatedAt: new Date(now - 4 * day + 6 * hour),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: student2._id,
            changedByName: student2.name,
            changedAt: new Date(now - 5 * day),
            reasonOrNote: 'Initial submission by student',
          },
          {
            status: 'In Progress',
            changedBy: staff2._id,
            changedByName: staff2.name,
            changedAt: new Date(now - 4 * day - 8 * hour),
            reasonOrNote: 'Plumbing technician Elena assigned',
          },
          {
            status: 'Resolved',
            changedBy: staff2._id,
            changedByName: staff2.name,
            changedAt: new Date(now - 4 * day + 6 * hour),
            reasonOrNote: 'Replaced faulty rubber washer and tightened valve union.',
          },
        ],
      },
      {
        complaintId: 'CMP-10494',
        title: 'Broken fluorescent tube light buzzing and unlit',
        description: 'Corner tube light in the reading area is half detached and making loud humming electrical noise.',
        category: 'Electrical',
        location: 'Central Library',
        roomNumber: 'Quiet Study Hall - 3rd Floor',
        priority: 'Urgent',
        status: 'Submitted',
        reporter: student1._id,
        createdAt: new Date(now - 4 * hour),
        isRepeatedIssue: false,
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: student1._id,
            changedByName: student1.name,
            changedAt: new Date(now - 4 * hour),
            reasonOrNote: 'Initial submission by student',
          },
        ],
      },
      {
        complaintId: 'CMP-10495',
        title: 'Wi-Fi AP router unreachable in seminar hall',
        description: 'Campus_Secure SSID is dropping packets and throwing authentication timeouts for everyone in the auditorium.',
        category: 'Internet',
        location: 'Student Activity Center',
        roomNumber: 'Main Auditorium',
        priority: 'High',
        status: 'Resolved',
        reporter: student2._id,
        assignedTo: staff1._id,
        createdAt: new Date(now - 3 * day),
        resolvedAt: new Date(now - 2 * day + 2 * hour), // ~26 hours to resolve
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: student2._id,
            changedByName: student2.name,
            changedAt: new Date(now - 3 * day),
            reasonOrNote: 'Initial report by Priya',
          },
          {
            status: 'Resolved',
            changedBy: staff1._id,
            changedByName: staff1.name,
            changedAt: new Date(now - 2 * day + 2 * hour),
            reasonOrNote: 'Cisco PoE switch port rebooted and firmware re-synced.',
          },
        ],
      },
      {
        complaintId: 'CMP-10496',
        title: 'Damaged wooden desk leg with exposed nail',
        description: 'Desk in row 3 is unstable and wobbles heavily, poses a scratch hazard for seated students.',
        category: 'Furniture',
        location: 'Engineering Block B',
        roomNumber: 'Room 108',
        priority: 'Low',
        status: 'Submitted',
        reporter: student2._id,
        isRepeatedIssue: true,
        repeatCount: 1,
        createdAt: new Date(now - 1 * day),
        statusHistory: [
          {
            status: 'Submitted',
            changedBy: student2._id,
            changedByName: student2.name,
            changedAt: new Date(now - 1 * day),
            reasonOrNote: 'Initial submission',
          },
        ],
      },
    ];

    await Complaint.insertMany(complaintsData);

    console.log('Seeding Lost and Found items with smart matching pairs...');
    const lostItem1 = await LostFoundItem.create({
      itemId: 'LF-20188',
      name: 'Space Grey Dell XPS 15 Laptop',
      type: 'Lost',
      category: 'Electronics',
      description: 'Lost my Dell laptop in a black sleeve case. Has an "Octocat" sticker and university hackathon badges on the lid.',
      location: 'Central Library 2nd Floor',
      dateLostOrFound: new Date(now - 2 * day),
      reporter: student1._id,
      status: 'Claimed',
      claims: [
        {
          claimant: student1._id,
          claimantName: student1.name,
          claimantEmail: student1.email,
          claimantPhone: student1.phone,
          proofDescription: 'Can unlock it with biometric fingerprint or student email alex@campus.edu. Desktop wallpaper is James Webb Deep Field.',
          status: 'Pending',
        },
      ],
    });

    const foundItem1 = await LostFoundItem.create({
      itemId: 'LF-20189',
      name: 'Dell Laptop in Neoprene Case',
      type: 'Found',
      category: 'Electronics',
      description: 'Found unattended laptop on table 14 near the silent study corner. Turned in to Library front circulation desk.',
      location: 'Central Library 2nd Floor',
      dateLostOrFound: new Date(now - 2 * day + 3 * hour),
      reporter: staff1._id,
      status: 'Open',
    });

    const lostItem2 = await LostFoundItem.create({
      itemId: 'LF-20190',
      name: 'Matte Blue Hydro Flask Water Bottle',
      type: 'Lost',
      category: 'Accessories/Bags',
      description: '32oz wide mouth insulated bottle with a small dent on the bottom rim and black paracord handle.',
      location: 'Gymnasium & Sports Complex',
      dateLostOrFound: new Date(now - 3 * day),
      reporter: student2._id,
      status: 'Open',
    });

    const foundItem2 = await LostFoundItem.create({
      itemId: 'LF-20191',
      name: 'Blue Insulated Water Flask',
      type: 'Found',
      category: 'Accessories/Bags',
      description: 'Found on bench next to basketball court B after evening practice.',
      location: 'Gymnasium & Sports Complex',
      dateLostOrFound: new Date(now - 3 * day + 1 * hour),
      reporter: staff2._id,
      status: 'Open',
    });

    const returnedItem = await LostFoundItem.create({
      itemId: 'LF-20192',
      name: 'Brown Leather Fossil Wallet with Student ID',
      type: 'Found',
      category: 'Documents/IDs',
      description: 'Contains campus cafeteria card, transit pass, and student ID.',
      location: 'Dining Hall / Cafeteria',
      dateLostOrFound: new Date(now - 7 * day),
      reporter: staff1._id,
      status: 'Returned',
      returnConfirmation: {
        returnedTo: 'Marcus Vance',
        returnedDate: new Date(now - 6 * day),
        verifiedBy: admin._id,
        notes: 'Owner verified government driver license and signed pickup register.',
      },
    });

    console.log('Seeding Notifications...');
    await Notification.insertMany([
      {
        recipient: student1._id,
        title: 'Status Update on CMP-10492',
        message: 'Your complaint regarding the Projector flickering in Lecture Hall 204 is now In Progress by Rajesh Sharma.',
        type: 'complaint',
        relatedId: 'CMP-10492',
        isRead: false,
      },
      {
        recipient: student1._id,
        title: 'Potential Match for Lost Laptop',
        message: 'A matching "Dell Laptop in Neoprene Case" was turned in at Central Library 2nd Floor.',
        type: 'lost_found',
        relatedId: 'LF-20188',
        isRead: false,
      },
      {
        recipient: student2._id,
        title: 'Complaint Resolved: CMP-10493',
        message: 'Your plumbing complaint in Science Complex has been marked as Resolved by Elena Rostova.',
        type: 'complaint',
        relatedId: 'CMP-10493',
        isRead: true,
      },
      {
        recipient: admin._id,
        title: 'Urgent Issue Reported',
        message: 'High priority complaint CMP-10494 submitted for Central Library electrical hazard.',
        type: 'complaint',
        relatedId: 'CMP-10494',
        isRead: false,
      },
    ]);

    console.log('✅ Seeding completed successfully!');
    console.log('--------------------------------------------------');
    console.log('Demo Credentials for Testing:');
    console.log('Student Account:');
    console.log('  Email:    student.alex@campus.edu');
    console.log('  Password: Password@123');
    console.log('');
    console.log('Admin / Staff Account:');
    console.log('  Email:    admin@campus.edu');
    console.log('  Password: Password@123');
    console.log('');
    console.log('Staff Member Account:');
    console.log('  Email:    staff.rajesh@campus.edu');
    console.log('  Password: Password@123');
    console.log('--------------------------------------------------');

    if (!auto) {
      await mongoose.connection.close();
      process.exit(0);
    }
  } catch (error) {
    console.error('Error seeding database:', error);
    if (!auto) {
      process.exit(1);
    }
  }
};

// If run directly from terminal
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('src/seed.js')) {
  seedDatabase(false);
}
