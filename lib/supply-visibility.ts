import type {ChainStage} from './ai-supply-chain';

export type VisibleStage = ChainStage & {hiddenCount:number};

// The industry map describes whole layers. Its prose and source URLs can name
// other stocks even after their ticker chips have been removed.
export function visibleStage(stage:ChainStage, industry:boolean, symbol:string, peer?:string):VisibleStage {
  if (!peer) return {...stage,hiddenCount:0};
  const companies=stage.companies.filter(t=>t===symbol || t===peer);
  const hiddenCount=stage.companies.length-companies.length;
  if (!companies.length) {
    return {
      id:stage.id, phase:stage.phase, x:stage.x, y:stage.y, icon:'',
      name:'', subtitle:'', companies, hiddenCount, description:'', output:'', watch:'', source:[],
    };
  }
  if (!industry) return {...stage,companies,hiddenCount};
  return {...stage, companies, hiddenCount, description:stage.subtitle,
    source:[], processes:undefined, watch:''};
}
