import { doc, getDocFromServer } from "firebase/firestore";
import type { RelasClient } from "./RelasClient";
import { parseMonitorReport, type ProfileMonitorReport } from "../../application/health-profile/profileMonitor";
export async function readProfileMonitor(client:RelasClient,scope:string):Promise<{report?:ProfileMonitorReport;status:"current"|"stale"|"absent"|"unavailable"}>{
 try{
  if(!client.auth.currentUser)return {status:"unavailable"};
  const [m,r]=await Promise.all([getDocFromServer(doc(client.db,"relas_scopes",scope,"workspace","current")),getDocFromServer(doc(client.db,"relas_scopes",scope,"profile_monitor","current"))]);
  if(!r.exists())return {status:"absent"};
  const report=parseMonitorReport(r.data().report);
  if(!report)return {status:"unavailable"};
  return {report,status:m.exists()&&m.data().snapshotId===report.workspaceRevision&&Date.now()>=Date.parse(report.checkedAt)&&Date.now()-Date.parse(report.checkedAt)<48*60*60*1000?"current":"stale"};
 }catch{return {status:"unavailable"};}
}
