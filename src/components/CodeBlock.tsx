import { useState, type FC } from "react";
import { Button, Typography } from "antd";
import { CopyOutlined, CheckOutlined } from "@ant-design/icons";
import { copyToClipboard } from "../utils";

const { Text } = Typography;

interface CodeBlockProps {
  children: string;
  language?: string;
}

const CodeBlock: FC<CodeBlockProps> = ({ children, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(children);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="code-block"
      style={{
        border: "1px solid #e8e8e8",
        borderRadius: "6px",
        marginTop: "8px",
        marginBottom: "16px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "6px 12px",
          backgroundColor: "#fafafa",
          borderBottom: "1px solid #e8e8e8",
          borderTopLeftRadius: "6px",
          borderTopRightRadius: "6px",
        }}
      >
        <Text
          type="secondary"
          style={{ fontSize: "12px", textTransform: "uppercase" }}
        >
          {language || "text"}
        </Text>
        <Button
          type="text"
          icon={copied ? <CheckOutlined /> : <CopyOutlined />}
          onClick={handleCopy}
          size="small"
          style={{ color: copied ? "#52c41a" : "inherit" }}
        >
          {copied ? "已拷贝" : "拷贝"}
        </Button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: "16px",
          overflow: "auto",
          fontFamily: "monospace",
          fontSize: "14px",
          lineHeight: "1.5",
          backgroundColor: "#fcfcfc",
          borderBottomLeftRadius: "6px",
          borderBottomRightRadius: "6px",
          maxHeight: "500px",
        }}
      >
        <code>{children}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
