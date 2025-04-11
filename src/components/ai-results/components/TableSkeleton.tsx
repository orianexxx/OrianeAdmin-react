interface TableSkeletonProps {
  limit: number;
}

export const TableSkeleton = ({ limit }: TableSkeletonProps) => {
  return (
    <>
      {Array.from({ length: limit }).map((_, index) => (
        <tr key={index} className="border-b">
          <td className="p-4 w-40">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-32">
            <div className="h-40 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-32">
            <div className="h-40 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-36">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-96">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-40">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 space-y-2 pl-8">
            <div className="h-8 w-36 bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-8 w-36 bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-8 w-36 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-56">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-36">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-4 w-20">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
        </tr>
      ))}
    </>
  );
};
