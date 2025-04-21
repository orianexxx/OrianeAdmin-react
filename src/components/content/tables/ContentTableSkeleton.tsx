interface ContentTableSkeletonProps {
  limit: number;
}

export const ContentTableSkeleton = ({ limit }: ContentTableSkeletonProps) => {
  return (
    <>
      {Array.from({ length: limit }).map((_, index) => (
        <tr key={index} className="border-b">
          <td className="py-5 w-44">
            <div className="ml-[55px] h-[120px] w-[72px] bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="ml-4 p-3 px-12 w-56">
            <div className="h-6 m-1 bg-gray-200 rounded-md animate-pulse" />
            <div className="h-6 m-1 bg-gray-200 rounded-md animate-pulse" />
            <div className="h-6 m-1 bg-gray-200 rounded-md animate-pulse" />
            <div className="h-6 m-1 bg-gray-200 rounded-md animate-pulse" />
          </td>
          <td className="p-3 px-12 w-52">
            <div className="h-6 m-1 bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-6 m-1 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-3 px-12 w-52">
            <div className="h-7 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-3 px-10 w-44">
            <div className="h-7 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-3 px-10 w-44">
            <div className="h-7 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-3 px-14 w-36">
            <div className="h-7 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-3 px-12 w-52">
            <div className="h-6 m-1 bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-6 m-1 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-3 px-12 w-44">
            <div className="h-6 bg-gray-200 rounded-lg animate-pulse" />
          </td>
          <td className="p-3 px-8 w-24">
            <div className="h-8 bg-gray-200 rounded-lg animate-pulse" />
          </td>
        </tr>
      ))}
    </>
  );
};
