export interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

export interface Links {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
}

export interface ImageWithProxyProps {
  imageUrl: string;
  altText?: string;
  className?: string;
}

export interface NavItem {
  label: string;
  href: string;
  visible: boolean;
  protected: boolean;
  component: React.FC;
  bottom?: boolean;
  icon: React.ReactNode | null;
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

export interface ErrorBoundaryState {
  hasError: boolean;
}
