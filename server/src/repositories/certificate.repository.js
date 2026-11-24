import { Certificate } from "../models/certificate.model.js";

export class CertificateRepository {
  create(payload) {
    return Certificate.create(payload);
  }

  findByEnrollment(enrollmentId) {
    return Certificate.findOne({ enrollment: enrollmentId }).populate("course student", "title slug name email");
  }

  findByCertificateNumber(certificateNumber) {
    return Certificate.findOne({ certificateNumber, status: "active" }).populate("course student", "title slug name");
  }

  findByStudent(studentId, options = {}) {
    const { page = 1, limit = 12 } = options;

    return Certificate.find({ student: studentId })
      .populate("course", "title slug thumbnail instructor")
      .sort("-issuedAt")
      .skip((page - 1) * limit)
      .limit(limit);
  }

  countByStudent(studentId) {
    return Certificate.countDocuments({ student: studentId });
  }
}

export const certificateRepository = new CertificateRepository();
