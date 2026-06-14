import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import MessageLoading from "./message-loading";
import { Button, ButtonProps } from "../button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

// ChatBubble
const chatBubbleVariant = cva(
  "flex items-start gap-3 max-w-[85%]", // Updated spacing and max-width
  {
    variants: {
      variant: {
        received: "self-start flex-row",
        sent: "self-end flex-row-reverse",
      },
      layout: {
        default: "",
        ai: "max-w-full w-full items-start", // Changed to items-start
      },
    },
    defaultVariants: {
      variant: "received",
      layout: "default",
    },
  }
);


interface ChatBubbleProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chatBubbleVariant> {}

const ChatBubble = React.forwardRef<HTMLDivElement, ChatBubbleProps>(
  ({ className, variant, layout, children, ...props }, ref) => (
    <div
      className={cn(
        chatBubbleVariant({ variant, layout, className }),
        "relative group", // Added bottom margin
      )}
      ref={ref}
      {...props}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child) && typeof child.type !== "string"
          ? React.cloneElement(child, {
              variant,
              layout,
            } as React.ComponentProps<typeof child.type>)
          : child,
      )}
    </div>
  ),
);
ChatBubble.displayName = "ChatBubble";

// ChatBubbleAvatar
interface ChatBubbleAvatarProps {
  src?: string;
  fallback?: string;
  className?: string;
}

const ChatBubbleAvatar: React.FC<ChatBubbleAvatarProps> = ({
  src,
  fallback,
  className,
}) => (
  <Avatar className={cn("w-8 h-8 mt-1", className)}>
    <AvatarImage src={src} alt="Avatar" />
    <AvatarFallback>{fallback}</AvatarFallback>
  </Avatar>
);


// ChatBubbleMessage
const chatBubbleMessageVariants = cva("px-4 py-3 min-h-[44px] flex flex-col gap-1", {
  variants: {
    variant: {
      received:
        "bg-gray-100 text-gray-900 rounded-2xl rounded-tl-none",
      sent: "bg-gray-800 text-gray-50 rounded-2xl rounded-tr-none",
    },
    layout: {
      default: "",
      ai: "border-t w-full rounded-none bg-transparent",
    },
  },
  defaultVariants: {
    variant: "received",
    layout: "default",
  },
});


interface ChatBubbleMessageProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "sent" | "received";
  layout?: "stacked" | "inline";
  isLoading?: boolean;
  tokenCount?: number;
  inputTokens?: number;
  outputTokens?: number;
  children?: React.ReactNode;
  isExternalEmbed?: boolean;
}

const ChatBubbleMessage = React.forwardRef<
  HTMLDivElement,
  ChatBubbleMessageProps
>(
  (
    { 
      className, 
      variant, 
      layout, 
      isLoading = false, 
      tokenCount,
      inputTokens,
      outputTokens,
      isExternalEmbed,
      children, 
      ...props 
    },
    ref,
  ) => (
    <TooltipProvider>
      <Tooltip>
        <div className="flex flex-col">
          <div
            className={cn(
              chatBubbleMessageVariants({ variant, layout, className }),
              "break-words max-w-full whitespace-pre-wrap text-[15px]",
            )}
            ref={ref}
            {...props}
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <MessageLoading />
              </div>
            ) : (
              children
            )}
          </div>
          {(!isExternalEmbed && tokenCount !== undefined || !isExternalEmbed && inputTokens !== undefined || !isExternalEmbed &&  outputTokens !== undefined) && (
            <TooltipTrigger asChild>
              <button className="p-1 hover:bg-accent rounded-full self-end mt-1">
                <Info className="h-4 w-4" />
              </button>
            </TooltipTrigger>
          )}
        </div>
        {(!isExternalEmbed && tokenCount !== undefined ||!isExternalEmbed &&  inputTokens !== undefined ||!isExternalEmbed &&  outputTokens !== undefined) && (
          <TooltipContent side="bottom" align="start" className="p-4">
            <div className="space-y-2">
              {inputTokens !== undefined && (
                <p className="text-sm">Input tokens: {inputTokens}</p>
              )}
              {outputTokens !== undefined && (
                <p className="text-sm">Output tokens: {outputTokens}</p>
              )}
              {tokenCount !== undefined && (
                <p className="text-sm">Total tokens: {tokenCount}</p>
              )}
            </div>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  ),
);
ChatBubbleMessage.displayName = "ChatBubbleMessage";

// ChatBubbleTimestamp
interface ChatBubbleTimestampProps
  extends React.HTMLAttributes<HTMLDivElement> {
  timestamp: string | Date;
}

const ChatBubbleTimestamp: React.FC<ChatBubbleTimestampProps> = ({
  timestamp,
  className,
  ...props
}) => {
  // Convert string to Date if needed
  const dateObj = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  
  // Format for display (hour:minute)
  const displayTime = dateObj?.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  
  // Format for hover (hour:minute:second)
  const detailedTime = dateObj?.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div
      className={cn(
        "text-xs text-gray-500 mt-1.5 px-1",
        className
      )}
      title={detailedTime}
      {...props}
    >
      {displayTime}
    </div>
  );
};


// ChatBubbleAction
type ChatBubbleActionProps = ButtonProps & {
  icon: React.ReactNode;
};

const ChatBubbleAction: React.FC<ChatBubbleActionProps> = ({
  icon,
  onClick,
  className,
  variant = "ghost",
  size = "icon",
  ...props
}) => (
  <Button
    variant={variant}
    size={size}
    className={className}
    onClick={onClick}
    {...props}
  >
    {icon}
  </Button>
);

interface ChatBubbleActionWrapperProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "sent" | "received";
  className?: string;
}

const ChatBubbleActionWrapper = React.forwardRef<
  HTMLDivElement,
  ChatBubbleActionWrapperProps
>(({ variant, className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "absolute top-1/2 -translate-y-1/2 flex opacity-0 group-hover:opacity-100 transition-opacity duration-200",
      variant === "sent"
        ? "-left-1 -translate-x-full flex-row-reverse"
        : "-right-1 translate-x-full",
      className,
    )}
    {...props}
  >
    {children}
  </div>
));
ChatBubbleActionWrapper.displayName = "ChatBubbleActionWrapper";

export {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleMessage,
  ChatBubbleTimestamp,
  chatBubbleVariant,
  chatBubbleMessageVariants,
  ChatBubbleAction,
  ChatBubbleActionWrapper,
};
