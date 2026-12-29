import { Link } from "react-router-dom";

export default function BackLink({ to = "/" }: { to?: string }) {
  return (
    <div className="flex mb-6">
      <Link
        to={to}
        className="text-preset-4-light flex justify-center items-center gap-2 py-2 px-8 dark:bg-blue-900 bg-gray-200 rounded"
      >
        <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 -960 960 960" fill="currentColor">
          <path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" />
        </svg>
        Back
      </Link>
    </div>
  );
}
