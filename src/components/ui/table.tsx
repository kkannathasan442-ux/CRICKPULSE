"use client";



export const Table = ({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={"border border-slate-800 rounded-xl overflow-hidden " + (className || "")} {...props}>
    <table className="w-full text-left text-sm">
      {children}
    </table>
  </div>
);

export const TableHeader = ({ children, className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={"bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs font-semibold " + (className || "")} {...props}>
    {children}
  </thead>
);

export const TableRow = ({ children, className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={className} {...props}>{children}</tr>
);

export const TableHead = ({ children, className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={"px-6 py-4 " + (className || "")} {...props}>
    {children}
  </th>
);

export const TableBody = ({ children, className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody className={"divide-y divide-slate-800 " + (className || "")} {...props}>
    {children}
  </tbody>
);

export const TableCell = ({ children, className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={"px-6 py-4 " + (className || "")} {...props}>
    {children}
  </td>
);
