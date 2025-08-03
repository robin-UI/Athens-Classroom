import pool from '../config/database';
import {
  Student,
  Teacher,
  Class,
  StudentEnrollment,
  Attendance,
  Grade,
  Fee,
  CreateStudentRequest,
  CreateTeacherRequest,
  CreateClassRequest,
  EnrollStudentRequest,
  MarkAttendanceRequest,
  RecordGradeRequest
} from '../types/student.types';

export class DatabaseService {
  // Student operations
  static async createStudent(studentData: CreateStudentRequest): Promise<Student> {
    const query = `
      INSERT INTO students (student_id, first_name, last_name, email, phone, date_of_birth, address)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      studentData.student_id,
      studentData.first_name,
      studentData.last_name,
      studentData.email,
      studentData.phone || null,
      studentData.date_of_birth || null,
      studentData.address || null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getAllStudents(): Promise<Student[]> {
    const query = 'SELECT * FROM students ORDER BY created_at DESC';
    const result = await pool.query(query);
    return result.rows;
  }

  static async getStudentById(id: number): Promise<Student | null> {
    const query = 'SELECT * FROM students WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async getStudentByStudentId(studentId: string): Promise<Student | null> {
    const query = 'SELECT * FROM students WHERE student_id = $1';
    const result = await pool.query(query, [studentId]);
    return result.rows[0] || null;
  }

  static async updateStudent(id: number, updateData: Partial<Student>): Promise<Student> {
    const fields = Object.keys(updateData).filter(key => key !== 'id');
    const values = fields.map(field => updateData[field as keyof Student]);
    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
    
    const query = `
      UPDATE students 
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, [id, ...values]);
    return result.rows[0];
  }

  static async deleteStudent(id: number): Promise<boolean> {
    const query = 'DELETE FROM students WHERE id = $1';
    const result = await pool.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Teacher operations
  static async createTeacher(teacherData: CreateTeacherRequest): Promise<Teacher> {
    const query = `
      INSERT INTO teachers (teacher_id, first_name, last_name, email, phone, department_id, designation)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      teacherData.teacher_id,
      teacherData.first_name,
      teacherData.last_name,
      teacherData.email,
      teacherData.phone || null,
      teacherData.department_id,
      teacherData.designation || null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getAllTeachers(): Promise<Teacher[]> {
    const query = `
      SELECT t.*, d.department_name, d.department_code
      FROM teachers t
      LEFT JOIN departments d ON t.department_id = d.id
      ORDER BY t.created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getTeacherById(id: number): Promise<Teacher | null> {
    const query = `
      SELECT t.*, d.department_name, d.department_code
      FROM teachers t
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE t.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  // Class operations
  static async createClass(classData: CreateClassRequest): Promise<Class> {
    const query = `
      INSERT INTO classes (class_code, course_id, teacher_id, semester, academic_year, max_students, schedule, classroom)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const values = [
      classData.class_code,
      classData.course_id,
      classData.teacher_id,
      classData.semester,
      classData.academic_year,
      classData.max_students || 30,
      classData.schedule || null,
      classData.classroom || null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getAllClasses(): Promise<any[]> {
    const query = `
      SELECT c.*, co.course_name, co.course_code, co.credits,
             t.first_name as teacher_first_name, t.last_name as teacher_last_name,
             d.department_name
      FROM classes c
      LEFT JOIN courses co ON c.course_id = co.id
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN departments d ON co.department_id = d.id
      ORDER BY c.created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getClassById(id: number): Promise<any | null> {
    const query = `
      SELECT c.*, co.course_name, co.course_code, co.credits,
             t.first_name as teacher_first_name, t.last_name as teacher_last_name,
             d.department_name
      FROM classes c
      LEFT JOIN courses co ON c.course_id = co.id
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN departments d ON co.department_id = d.id
      WHERE c.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  // Student enrollment operations
  static async enrollStudent(enrollmentData: EnrollStudentRequest): Promise<StudentEnrollment> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Check if class is full
      const classQuery = 'SELECT * FROM classes WHERE id = $1';
      const classResult = await client.query(classQuery, [enrollmentData.class_id]);
      
      if (!classResult.rows[0]) {
        throw new Error('Class not found');
      }
      
      const classInfo = classResult.rows[0];
      if (classInfo.current_students >= classInfo.max_students) {
        throw new Error('Class is full');
      }
      
      // Check if student is already enrolled
      const existingEnrollment = await client.query(
        'SELECT id FROM student_enrollments WHERE student_id = $1 AND class_id = $2',
        [enrollmentData.student_id, enrollmentData.class_id]
      );
      
      if (existingEnrollment.rows.length > 0) {
        throw new Error('Student is already enrolled in this class');
      }
      
      // Enroll student
      const enrollQuery = `
        INSERT INTO student_enrollments (student_id, class_id)
        VALUES ($1, $2)
        RETURNING *
      `;
      const enrollResult = await client.query(enrollQuery, [
        enrollmentData.student_id,
        enrollmentData.class_id
      ]);
      
      // Update class current_students count
      await client.query(
        'UPDATE classes SET current_students = current_students + 1 WHERE id = $1',
        [enrollmentData.class_id]
      );
      
      await client.query('COMMIT');
      return enrollResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getStudentEnrollments(studentId: number): Promise<any[]> {
    const query = `
      SELECT se.*, c.class_code, co.course_name, co.course_code, co.credits,
             t.first_name as teacher_first_name, t.last_name as teacher_last_name
      FROM student_enrollments se
      LEFT JOIN classes c ON se.class_id = c.id
      LEFT JOIN courses co ON c.course_id = co.id
      LEFT JOIN teachers t ON c.teacher_id = t.id
      WHERE se.student_id = $1
      ORDER BY se.created_at DESC
    `;
    const result = await pool.query(query, [studentId]);
    return result.rows;
  }

  static async getClassEnrollments(classId: number): Promise<any[]> {
    const query = `
      SELECT se.*, s.student_id, s.first_name, s.last_name, s.email
      FROM student_enrollments se
      LEFT JOIN students s ON se.student_id = s.id
      WHERE se.class_id = $1 AND se.status = 'enrolled'
      ORDER BY s.last_name, s.first_name
    `;
    const result = await pool.query(query, [classId]);
    return result.rows;
  }

  // Attendance operations
  static async markAttendance(attendanceData: MarkAttendanceRequest): Promise<Attendance> {
    const query = `
      INSERT INTO attendance (student_id, class_id, attendance_date, status, marked_by)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (student_id, class_id, attendance_date)
      DO UPDATE SET status = $4, marked_by = $5, marked_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    const values = [
      attendanceData.student_id,
      attendanceData.class_id,
      attendanceData.attendance_date,
      attendanceData.status,
      attendanceData.marked_by
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getStudentAttendance(studentId: number, classId: number): Promise<Attendance[]> {
    const query = `
      SELECT a.*, c.class_code, co.course_name
      FROM attendance a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN courses co ON c.course_id = co.id
      WHERE a.student_id = $1 AND a.class_id = $2
      ORDER BY a.attendance_date DESC
    `;
    const result = await pool.query(query, [studentId, classId]);
    return result.rows;
  }

  static async getClassAttendance(classId: number | string, date?: string): Promise<any[]> {
    let query = `
      SELECT a.*, s.student_id, s.first_name, s.last_name
      FROM attendance a
      LEFT JOIN students s ON a.student_id = s.id
      WHERE a.class_id = $1
    `;
    const values = [classId];
    
    if (date) {
      query += ' AND a.attendance_date = $2';
      values.push(date);
    }

    query += ' ORDER BY s.last_name, s.first_name, a.attendance_date DESC';
    const result = await pool.query(query, values);
    return result.rows;
  }

  // Grade operations
  static async recordGrade(gradeData: RecordGradeRequest): Promise<Grade> {
    const query = `
      INSERT INTO grades (student_id, class_id, exam_type, marks_obtained, total_marks, exam_date, graded_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      gradeData.student_id,
      gradeData.class_id,
      gradeData.exam_type,
      gradeData.marks_obtained,
      gradeData.total_marks,
      gradeData.exam_date || null,
      gradeData.graded_by
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getStudentGrades(studentId: number, classId?: number): Promise<any[]> {
    let query = `
      SELECT g.*, c.class_code, co.course_name, co.course_code,
             t.first_name as graded_by_first_name, t.last_name as graded_by_last_name
      FROM grades g
      LEFT JOIN classes c ON g.class_id = c.id
      LEFT JOIN courses co ON c.course_id = co.id
      LEFT JOIN teachers t ON g.graded_by = t.id
      WHERE g.student_id = $1
    `;
    const values = [studentId];
    
    if (classId) {
      query += ' AND g.class_id = $2';
      values.push(classId);
    }
    
    query += ' ORDER BY g.created_at DESC';
    const result = await pool.query(query, values);
    return result.rows;
  }

  static async getClassGrades(classId: number | string, examType?: string): Promise<any[]> {
    let query = `
      SELECT g.*, s.student_id, s.first_name, s.last_name
      FROM grades g
      LEFT JOIN students s ON g.student_id = s.id
      WHERE g.class_id = $1
    `;
    const values = [classId];
    
    if (examType) {
      query += ' AND g.exam_type = $2';
      values.push(examType);
    }
    
    query += ' ORDER BY s.last_name, s.first_name, g.created_at DESC';
    const result = await pool.query(query, values);
    return result.rows;
  }

  // Fee operations
  static async createFee(feeData: Partial<Fee>): Promise<Fee> {
    const query = `
      INSERT INTO fees (student_id, fee_type, amount, due_date, academic_year, semester)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      feeData.student_id,
      feeData.fee_type,
      feeData.amount,
      feeData.due_date,
      feeData.academic_year,
      feeData.semester
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getStudentFees(studentId: number): Promise<Fee[]> {
    const query = `
      SELECT * FROM fees 
      WHERE student_id = $1 
      ORDER BY due_date DESC, created_at DESC
    `;
    const result = await pool.query(query, [studentId]);
    return result.rows;
  }

  static async payFee(feeId: number, paidAmount: number): Promise<Fee> {
    const query = `
      UPDATE fees 
      SET paid_amount = $2, payment_date = CURRENT_DATE, 
          status = CASE WHEN $2 >= amount THEN 'paid' ELSE 'pending' END
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, [feeId, paidAmount]);
    return result.rows[0];
  }

  // Dashboard/Analytics operations
  static async getDashboardStats(): Promise<any> {
    const queries = [
      'SELECT COUNT(*) as total_students FROM students WHERE status = $1',
      'SELECT COUNT(*) as total_teachers FROM teachers WHERE status = $1',
      'SELECT COUNT(*) as total_classes FROM classes WHERE status = $1',
      'SELECT COUNT(*) as total_departments FROM departments'
    ];
    
    const results = await Promise.all([
      pool.query(queries[0], ['active']),
      pool.query(queries[1], ['active']),
      pool.query(queries[2], ['active']),
      pool.query(queries[3])
    ]);
    
    return {
      total_students: parseInt(results[0].rows[0].total_students),
      total_teachers: parseInt(results[1].rows[0].total_teachers),
      total_classes: parseInt(results[2].rows[0].total_classes),
      total_departments: parseInt(results[3].rows[0].total_departments)
    };
  }

  static async getStudentsByDepartment(): Promise<any[]> {
    const query = `
      SELECT d.department_name, d.department_code, COUNT(DISTINCT s.id) as student_count
      FROM departments d
      LEFT JOIN courses co ON d.id = co.department_id
      LEFT JOIN classes c ON co.id = c.course_id
      LEFT JOIN student_enrollments se ON c.id = se.class_id
      LEFT JOIN students s ON se.student_id = s.id AND s.status = 'active'
      GROUP BY d.id, d.department_name, d.department_code
      ORDER BY student_count DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getRecentEnrollments(limit: number = 10): Promise<any[]> {
    const query = `
      SELECT se.*, s.student_id, s.first_name, s.last_name,
             c.class_code, co.course_name
      FROM student_enrollments se
      LEFT JOIN students s ON se.student_id = s.id
      LEFT JOIN classes c ON se.class_id = c.id
      LEFT JOIN courses co ON c.course_id = co.id
      ORDER BY se.created_at DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows;
  }

  // Search operations
  static async searchStudents(searchTerm: string): Promise<Student[]> {
    const query = `
      SELECT * FROM students 
      WHERE student_id ILIKE $1 OR first_name ILIKE $1 OR last_name ILIKE $1 OR email ILIKE $1
      ORDER BY last_name, first_name
      LIMIT 20
    `;
    const result = await pool.query(query, [`%${searchTerm}%`]);
    return result.rows;
  }

  static async searchTeachers(searchTerm: string): Promise<any[]> {
    const query = `
      SELECT t.*, d.department_name, d.department_code
      FROM teachers t
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE t.teacher_id ILIKE $1 OR t.first_name ILIKE $1 OR t.last_name ILIKE $1 OR t.email ILIKE $1
      ORDER BY t.last_name, t.first_name
      LIMIT 20
    `;
    const result = await pool.query(query, [`%${searchTerm}%`]);
    return result.rows;
  }
}