// A public description is scoped to one work, version and story stage. Never
// combine childhood/adulthood or differently revised texts into one portrait.
export function publicDescriptionGroups(claims,predicate){
  const groups=new Map();
  for(const claim of claims){
    if(claim.predicate!==predicate||!claim.accepted||!claim.context_supported||!claim.context_public||claim.spoiler)continue;
    const key=JSON.stringify([claim.subject_id,claim.context_work_id,claim.context_version_id??null,claim.story_stage??null]);
    if(!groups.has(key))groups.set(key,{
      subjectId:claim.subject_id,workId:claim.context_work_id,
      versionId:claim.context_version_id??null,stage:claim.story_stage??null,
      workLabel:claim.work_label,versionLabel:claim.version_label,
      descriptions:[],
    });
    groups.get(key).descriptions.push(claim.value_text);
  }
  return [...groups.values()];
}
