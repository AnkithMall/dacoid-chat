import * as React from "react"
import { useNavigate,Link } from 'react-router-dom'; // Add this import

import {
  AudioWaveform,
  BookOpen,
  Bot,
  ChevronsUpDown,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  LayoutDashboard,
  MessageSquare,
  History,
  Star,
  MessageSquareMore,
  Users,
  CreditCard,
  Share2,
  Key,
  MessageCircle,
  Zap,
  ShieldCheck,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarFooter,
  useSidebar
} from "@/components/ui/sidebar"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

import { useAuth } from './AuthProvider';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

export function AppSidebar({
  ...props
}) {
  const {
    state,
    open,
    setOpen,
    openMobile,
    setOpenMobile,
    isMobile,
    toggleSidebar,
  } = useSidebar()
  const { user,accounts,selectOrganizationHandler,selectedAccount } = useAuth();
  //console.log("user ",user);
  //console.log("accounts ",accounts);
  const org = accounts.filter(account => account.personal_account === false).map((account,i) => ({title: account.name, account_id: account.account_id, icon: './icons/help.svg', isActive: i === 0}));
  //console.log("org ",org);
  const [organization, setOrganization] = React.useState(org);
  // This is sample data.
  const data = {
    user: {
      name: user?.user?.user_metadata.name,
      email: user?.user?.user_metadata.email,
      avatar: user?.user?.user_metadata.avatar_url,
    },
    organization: [
      {
        title: "Dacoid",
        account_id: "#",
        icon: './icons/help.svg',
        isActive: true
      },
      {
        title: "Organization",
        url: "#",
        icon: './icons/contact.svg',
        isActive: false
      },
    ],

    navMain: [
      {
        title: "Platform",
        url: "#",
        items: [
          ...(user?.user?.user_metadata?.is_super_admin ? [{
            title: "Admin",
            url: "/admin",
            icon: <ShieldCheck className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'admin'
          }] : []),
          {
            title: "Overview",
            url: "/overview",
            icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'overview'
          },
          {
            title: "Chatbots",
            url: "/chatbot",
            icon: <MessageSquare className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'chatbot',
            'data-tour': 'chatbots'
          },
          {
            title: "Chat History",
            url: "/chat-history",
            icon: <History className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'chat-history',
            'data-tour': 'chat-history'
          },
          {
            title: "Starred Chat",
            url: "/starred-chat",
            icon: <Star className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'starred-chat'
          },
          {
            title: "Canned messages",
            url: "/canned-messages",
            icon: <MessageSquareMore className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'canned-messages',
            'data-tour': 'canned-messages'
          }
        ],
      },
      {
        title: "Others",
        url: "#",
        items: [
          {
            title: "Team",
            url: "/teams",
            icon: <Users className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'teams'
          },
          {
            title: "Settings",
            url: "/settings",
            icon: <Settings2 className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'settings',
            'data-tour': 'settings'
          },
          {
            title: "Documentation",
            url: "https://dacoid-preview.mintlify.app/docs/get-started",
            icon: <BookOpen className="w-[18px] h-[18px]" />,
            isActive: false
          },
          {
            title: "Credits",
            url: "/credits",
            icon: <CreditCard className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'credits'
          },
          {
            title: "Referrals",
            url: "/referrals",
            icon: <Share2 className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'referrals'
          },
          // {
          //   title: "API Keys",
          //   url: "/api-keys",
          //   icon: <Key className="w-[18px] h-[18px]" />,
          //   isActive: props.endpoint === 'api-keys'
          // },
          {
            title: "Feedback",
            url: "/feedback",
            icon: <MessageCircle className="w-[18px] h-[18px]" />,
            isActive: props.endpoint === 'feedback'
          },
          // {
          //   title: "Webhooks",
          //   url: "/webhooks",
          //   icon: <Zap className="w-[18px] h-[18px]" />,
          //   isActive: props.endpoint === 'webhooks'
          // },
        ],
      },
    ]
  }
  
  const navigate = useNavigate(); // Initialize navigate
  const handleNavigation = (route) => {
    console.log(`Navigating to: ${route}`);

    navigate(route); // Navigate to the specified route
  };

  const activeStyle = "text-[#007AFF] font-inter font-semibold text-[12px] pl-3 bg-white py-5 shadow-md rounded-md";
  const activeStyleOrg = "text-[#007AFF] font-inter font-semibold text-[12px] bg-primary text-white hover:bg-primary hover:text-white py-2 shadow-md rounded-md";
  const normalStyle = "font-inter font-semibold text-[12px] pl-3 py-4";
  const iconStyle = "";

  React.useEffect(() => {
    if(accounts.length > 0){
      console.log("Accounts = ",accounts);
      //const orgs = accounts.filter(account => account.personal_account === false).map((account,i) => ({title: account.name, account_id: account.account_id, icon: './icons/help.svg', isActive: i === 0}));
      const orgs = accounts.map((account,i) => ({title: account.name, account_id: account.account_id, icon: './icons/help.svg', isActive: i === 0}));
      setOrganization(orgs);
    }
  }, [accounts]);
  return (
    (<Sidebar collapsible="icon" {...props} className="bg-[#F6F8FA]">
      <SidebarHeader className=" py-[20px] px-[16px]">
        {/* <TeamSwitcher teams={data.teams} /> */}
              <div onClick={() => handleNavigation('/chatbot')} className="flex items-center gap-2 sidebar-logo">
                <div className="flex items-center justify-center">
                  <img 
                    src="/icons/image.png" 
                    alt="DacoidChat Logo" 
                    className={`${state === "collapsed" ? "w-12 h-12" : "w-12 h-12"}`}
                  />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className={`font-semibold font-anta text-[16.5px] font-normal ${state === "collapsed" ? "hidden" : ""}`}>DacoidChat</span>
                  <span className={`font-semibold font-anta text-[16.5px] font-normal ${state === "expanded" ? "hidden" : ""}`}>D</span>
                </div>
              </div>
        {/* <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu> */}
      </SidebarHeader>
      <SidebarContent>
        {/* <NavMain items={data.navMain[0]} title="Platform" />
        <NavMain items={data.navMain[1]} title="Others" /> */}
        {/* <NavProjects projects={data.projects} /> */}
        <SidebarGroup className={state === "collapsed" ? "hidden" : ""}>
          <SidebarGroupLabel className="w-full m-0 p-0 ">
            <Menubar className="bg-inherit border-transparent shadow-none w-full m-0 p-0 " >
              <MenubarMenu >
                <MenubarTrigger className="cursor-pointer flex justify-between items-center w-full"> {selectedAccount?.name} <ChevronsUpDown className="size-4" /> </MenubarTrigger>
                <MenubarContent side="down">
                  {organization.map((item) => (
                    <MenubarItem key={item.title} className={item.account_id === selectedAccount?.account_id ?`${activeStyleOrg}`:""}>
                      <Link onClick={() => selectOrganizationHandler(item.account_id)} className="w-full">
                        {state === "expanded" && item.title}
                      </Link>
                    </MenubarItem>
                  ))}
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
          </SidebarGroupLabel>
        </SidebarGroup>
        
        {data.navMain.map((item) => (
          <SidebarGroup key={item.title}>
            <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {item.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild  
                      className={item.isActive ?`${activeStyle}`:`${normalStyle}`} 
                      tooltip={item.title}
                    >
                      <Link 
                        to={item.url} 
                        data-tour={item['data-tour']}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        {item.icon}
                        {state === "expanded" && item.title}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>)
  );
}
