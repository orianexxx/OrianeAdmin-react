interface TableSkeletonProps {
  limit: number;
}

export const TableSkeleton = ({ limit }: TableSkeletonProps) => {
  return (
    <>
      {Array.from({ length: limit }).map((_, index) => (
        <tr key={index} className="border-b">
          {/* Job ID */}
          <td className="p-4 text-center">
            <div className="h-8 w-[32px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Monitored */}
          <td className="p-4 text-center">
            <div className="mx-auto h-[120px] w-[64px] bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Watched */}
          <td className="p-4 text-center">
            <div className="mx-auto h-[120px] w-[64px] bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Monitored by */}
          <td className="p-4 text-center">
            <div className="h-8 w-[100px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* AI Model */}
          <td className="p-4 text-center">
            <div className="h-8 w-[180px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Model Similarity */}
          <td className="p-4 text-center">
            <div className="h-8 w-[90px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Max Videos Similarity */}
          <td className="p-4 text-center">
            <div className="h-8 w-[90px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Avg Videos Similarity */}
          <td className="p-4 text-center">
            <div className="h-8 w-[90px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Matching Videos */}
          <td className="p-4 text-center">
            <div className="h-8 w-[120px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Created At */}
          <td className="p-4 text-center">
            <div className="h-8 w-[110px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
          {/* Actions */}
          <td className="p-4 text-center">
            <div className="h-8 w-[80px] mx-auto bg-gray-200 rounded-lg animate-pulse" />
          </td>
        </tr>
      ))}
    </>
  );
};
