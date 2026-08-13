import React from "react";

const AdminHeading = ({
  content = "Tiêu đề",
  level = 2,
  align = "left",
}) => {

  const Tag = `h${level}`;

  return (
    <Tag
      className="font-bold text-gray-800"
      style={{ textAlign: align }}
    >
      {content}
    </Tag>
  );
};

export default AdminHeading;