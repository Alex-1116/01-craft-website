import { PackageOpenIcon } from 'lucide-react';

export default function ({ message }: { message: string }) {
  return (
    <div className="flex h-[30vh] w-full flex-col items-center justify-center gap-4">
      <PackageOpenIcon className="size-12 text-muted-foreground" />
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}
