export class CreateThreadDto {
    thread_id: string;

    asst_id: string;

    agent: {

      id:string,

      name:string,

      avatar:string,

      role:string

    };

    status: string;

    account: string;

    messages: { content: string; role: string }[];

    variables:{name:string;value:string}[];

    creation_date:Date;

    last_updated:Date;

    lead_name:string;

    params: Record<string, string>;
    client_details: Record<string, string>;

    isPreview?: boolean;
  }

  

