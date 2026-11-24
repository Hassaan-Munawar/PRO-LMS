import assert from "node:assert/strict";
import test from "node:test";
import { courseRepository } from "../src/repositories/course.repository.js";
import { enrollmentRepository } from "../src/repositories/enrollment.repository.js";

test("public catalog queries keep the lesson outline but omit protected media fields", () => {
  const queries = [
    courseRepository.findPublishedBySlug("example-course"),
    courseRepository.findPublished({}, { page: 1, limit: 12 })
  ];

  for (const query of queries) {
    assert.deepEqual(query.projection(), {
      "-sections.lessons.video": 0,
      "-sections.lessons.resources": 0
    });
  }
});

test("enrollment queries retain protected lesson media for enrolled learners", () => {
  const courseQuery = courseRepository.findById("507f1f77bcf86cd799439011");
  const enrollmentQuery = enrollmentRepository.findStudentEnrollments("507f1f77bcf86cd799439012");
  const lessonQuery = enrollmentRepository.findByIdForStudent(
    "507f1f77bcf86cd799439013",
    "507f1f77bcf86cd799439012"
  );

  assert.equal(courseQuery.projection(), undefined);
  assert.match(enrollmentQuery.mongooseOptions().populate.course.select, /(^|\s)sections(\s|$)/);
  assert.equal(lessonQuery.mongooseOptions().populate.course.select, undefined);
});
