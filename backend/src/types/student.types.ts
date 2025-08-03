export interface Student {
  id: number;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  date_of_birth?: Date;
  address?: string;
  enrollment_date: Date;
  status: "active" | "inactive" | "graduated" | "suspended";
  cgpa: number;
  created_at: Date;
  updated_at: Date;
}

export interface Department {
  id: number;
  department_code: string;
  department_name: string;
  head_of_department?: string;
  created_at: Date;
}

export interface Course {
  id: number;
  course_code: string;
  course_name: string;
  department_id: number;
  credits: number;
  semester: number;
  course_type: "theory" | "practical" | "lab";
  description?: string;
  created_at: Date;
}

export interface Teacher {
  id: number;
  teacher_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  department_id: number;
  designation?: string;
  joining_date: Date;
  status: "active" | "inactive";
  created_at: Date;
}

export interface Class {
  id: number;
  class_code: string;
  course_id: number;
  teacher_id: number;
  semester: number;
  academic_year: string;
  max_students: number;
  current_students: number;
  schedule?: string;
  classroom?: string;
  status: "active" | "inactive" | "completed";
  created_at: Date;
}

export interface StudentEnrollment {
  id: number;
  student_id: number;
  class_id: number;
  enrollment_date: Date;
  status: "enrolled" | "dropped" | "completed";
  grade?: string;
  grade_points?: number;
  attendance_percentage: number;
  created_at: Date;
}

export interface Attendance {
  id: number;
  student_id: number;
  class_id: number;
  attendance_date: Date;
  status: "present" | "absent" | "late";
  marked_by: number;
  marked_at: Date;
}

export interface Grade {
  id: number;
  student_id: number;
  class_id: number;
  exam_type: "midterm" | "final" | "assignment" | "quiz";
  marks_obtained: number;
  total_marks: number;
  percentage: number;
  exam_date?: Date;
  graded_by: number;
  created_at: Date;
}

export interface Fee {
  id: number;
  student_id: number;
  fee_type: "tuition" | "library" | "lab" | "sports" | "misc";
  amount: number;
  due_date: Date;
  paid_amount: number;
  payment_date?: Date;
  status: "pending" | "paid" | "overdue" | "waived";
  academic_year: string;
  semester: number;
  created_at: Date;
}

export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: "admin" | "teacher" | "student";
  reference_id?: number;
  is_active: boolean;
  last_login?: Date;
  created_at: Date;
  updated_at: Date;
}

// Request/Response types
export interface CreateStudentRequest {
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
}

export interface CreateTeacherRequest {
  teacher_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  department_id: number;
  designation?: string;
}

export interface CreateClassRequest {
  class_code: string;
  course_id: number;
  teacher_id: number;
  semester: number;
  academic_year: string;
  max_students?: number;
  schedule?: string;
  classroom?: string;
}

export interface EnrollStudentRequest {
  student_id: number;
  class_id: number;
}

export interface MarkAttendanceRequest {
  student_id: number;
  class_id: number;
  attendance_date: string;
  status: "present" | "absent" | "late";
  marked_by: number;
}

export interface RecordGradeRequest {
  student_id: number;
  class_id: number;
  exam_type: "midterm" | "final" | "assignment" | "quiz";
  marks_obtained: number;
  total_marks: number;
  exam_date?: string;
  graded_by: number;
}
