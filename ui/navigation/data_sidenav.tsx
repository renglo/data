import {
  LineChart,
  Ghost,
  Telescope,
  Microscope,
  Orbit,
  Search,
  Sparkles,
  KeyRound,
} from "lucide-react"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

//import { NavLink } from 'react-router-dom'


interface ToolMenuProps {
    portfolio: string;
    org: string;
    tool?: string;
    section?: string;
    onNavigate: (path: string) => void;
}


export default function ToolDataSideNav({portfolio,org,tool,section,onNavigate}:ToolMenuProps) {    
       
      return ( 
        
        <nav 
          className={
            (!org || org=='settings' )
              ? 'hidden' 
              : 'flex flex-col items-center gap-4 px-1 sm:py-4'
          }  
        >           
          <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex hidden items-center flex-col">
                    <button
                    onClick={() => onNavigate(`/${portfolio}/${org}/${tool}`)}
                    className={
                      tool === 'data'
                        ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                        : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                    }
                    >
                      <LineChart className="h-5 w-5" />
                      <span className="sr-only">Metrics</span>
                    </button>

                    <span className="text-xxs ">Metrics</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">Metrics</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center flex-col">
                    <button
                    onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/explorer`)}
                    className={
                      tool === 'explorer'
                        ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                        : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                    }
                    >
                      <Telescope className="h-5 w-5" />
                      <span className="sr-only">Explorer</span>
                    </button>

                    <span className="text-xxs ">Explorer</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">Explorer</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center flex-col">
                    <button
                    onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/tmp_artifact`)}
                    className={
                      tool === 'tmp_artifact'
                        ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                        : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                    }
                    >
                      <Ghost className="h-5 w-5" />
                      <span className="sr-only">Temporary</span>
                    </button>

                    <span className="text-xxs ">Temporary</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">Temporary</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center flex-col">
              <button
                onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/inspect`)}
                className={
                  section === 'inspect'
                    ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                    : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                }
              >
                <Microscope className="h-5 w-5" />
                <span className="sr-only">Chats</span>
              </button>
              <span className="text-xxs ">Chats</span>
            </div>
          </TooltipTrigger>
          <TooltipContent side="right">Chats</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center flex-col">
                <button
                onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/graph`)}
                className={
                  section === 'graph'
                    ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                    : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                }
                >
                  <Orbit className="h-5 w-5" />
                  <span className="sr-only">Graph</span>
                </button>

                <span className="text-xxs ">Graph</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">Graph</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center flex-col">
                <button
                onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/search`)}
                className={
                  section === 'search'
                    ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                    : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                }
                >
                  <Search className="h-5 w-5" />
                  <span className="sr-only">Search</span>
                </button>

                <span className="text-xxs ">Search</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">Search</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center flex-col">
                <button
                onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/timeseries`)}
                className={
                  section === 'timeseries'
                    ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                    : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                }
                >
                  <LineChart className="h-5 w-5" />
                  <span className="sr-only">TimeSeries</span>
                </button>

                <span className="text-xxs ">Series</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">TimeSeries explorer</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center flex-col">
                <button
                onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/llm`)}
                className={
                  section === 'llm'
                    ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                    : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                }
                >
                  <Sparkles className="h-5 w-5" />
                  <span className="sr-only">LLM</span>
                </button>

                <span className="text-xxs ">LLM</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">LLM explorer</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center flex-col">
                <button
                onClick={() => onNavigate(`/${portfolio}/${org}/${tool}/secrets`)}
                className={
                  section === 'secrets'
                    ? 'group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-gray-200 text-lg font-semibold text-muted-foreground md:h-12 md:w-12 md:text-base'
                    : 'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8'
                }
                >
                  <KeyRound className="h-5 w-5" />
                  <span className="sr-only">Secrets</span>
                </button>

                <span className="text-xxs ">Secrets</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">Secrets</TooltipContent>
        </Tooltip>
      </TooltipProvider>

        </nav>
      )
    }