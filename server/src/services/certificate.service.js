import { certificateRepository } from "../repositories/certificate.repository.js";
import { enrollmentRepository } from "../repositories/enrollment.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { notificationService } from "./notification.service.js";
import { ApiError } from "../utils/apiError.js";

export class CertificateService {
  async issueCertificate(student, enrollmentId) {
    const enrollment = await enrollmentRepository.findByIdForStudent(enrollmentId, student.id);

    if (!enrollment) {
      throw ApiError.notFound("Enrollment not found");
    }

    if (enrollment.status !== "completed" || enrollment.progressPercent < 100) {
      throw ApiError.badRequest("Course must be completed before a certificate can be issued");
    }

    const existing = await certificateRepository.findByEnrollment(enrollment.id);

    if (existing) {
      return existing;
    }

    const instructor = await userRepository.findById(enrollment.course.instructor);
    const certificate = await certificateRepository.create({
      student: student.id,
      course: enrollment.course.id,
      enrollment: enrollment.id,
      metadata: {
        studentName: student.name,
        courseTitle: enrollment.course.title,
        instructorName: instructor?.name || "PROLMS Instructor"
      }
    });

    enrollment.certificateIssuedAt = certificate.issuedAt;
    await enrollmentRepository.save(enrollment);

    try {
      await notificationService.create({
        recipient: student.id,
        type: "certificate",
        title: "Certificate Issued",
        body: `Your certificate for "${enrollment.course.title}" (${certificate.certificateNumber}) is ready.`,
        actionUrl: "/certificates"
      });
    } catch {
      // Non-blocking notification
    }

    return certificate;
  }

  async listMyCertificates(student, query) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 12), 50);
    const [certificates, total] = await Promise.all([
      certificateRepository.findByStudent(student.id, { page, limit }),
      certificateRepository.countByStudent(student.id)
    ]);

    return {
      certificates,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async verifyCertificate(certificateNumber) {
    const certificate = await certificateRepository.findByCertificateNumber(certificateNumber);

    if (!certificate) {
      throw ApiError.notFound("Certificate not found");
    }

    return certificate;
  }
}

export const certificateService = new CertificateService();
