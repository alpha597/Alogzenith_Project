import React from "react";
import CoursePage from "../components/course";

// CoursePage now reads courseId via useParams() internally
export default function Courses() {
  return <CoursePage />;
}