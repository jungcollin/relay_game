"use strict";

function riverBeaver(k){
  const {T,group,mat,oval,path,box,m}=k;
  const coat=hex=>mat(hex,.028,.61,{bumpMap:m.leather.bumpMap,bumpScale:.014});
  const fur=coat(0x954220),cream=coat(0xffc17b),mask=coat(0x5f2e1c),tip=mat(0x210e12,.174,.221);
  const glint=new T.MeshBasicMaterial({color:0xfff5df});
  const root=group();
  oval(root,fur,0,.322,.094,.562,.676,.547);
  oval(root,cream,0,.229,.342,.471,.528,.347);
  const tail=group(root,0,.149,-.312);
  oval(tail,mask,0,0,-.571,.294,.096,.721);
  for(let j=0;j<7;j++)for(const d of [-1,1])oval(tail,fur,0,.085,-.961+.106*j,.014,.014,.257).rotation.y=d*.772;
  const head=group(root,0,.936,.114);
  oval(head,fur,0,0,0,.584,.539,.471);
  const arms=[];
  for(const d of [-1,1]){
    oval(head,mask,d*.457,.369,-.046,.16,.183,.139);
    oval(head,cream,d*.463,.382,.039,.104,.112,.101);
    oval(head,mask,d*.257,.047,.386,.128,.159,.113);
    oval(head,tip,d*.252,.057,.427,.096,.117,.105);
    oval(head,glint,d*.221,.091,.518,.028);
    oval(head,glint,d*.273,.028,.524,.013);
    oval(head,cream,d*.171,-.138,.402,.244,.176,.173);
    for(let j=0;j<3;j++){
      const y=-.126-j*.029;
      oval(head,mask,d*(.257+j*.02),y,.547-j*.011,.011);
      path(head,mask,[[.297*d,y,.483],[.411*d,y-.021*j,.531],[.632*d,y+.036-j*.047,.504]],.006);
    }
    box(head,m.cream,d*.069,-.318,.492,.125,.183,.084,.022);
    const arm=group(root,d*.453,.577,.06);
    oval(arm,fur,0,-.087,.289,.171,.164,.383).rotation.x=.261;
    oval(arm,mask,0,-.159,.632,.148,.131,.165);
    for(let j=0;j<3;j++)oval(arm,mask,(j-1)*.067,-.171,.764,.038,.071,.101);
    arms.push(arm);
  }
  oval(head,tip,0,-.063,.554,.156,.089,.088);
  function swim(t,reach){
    head.rotation.y=.131*Math.cos(t*2.571);
    head.rotation.x=.091*Math.sin(t*2.131)-.18*reach;
    tail.rotation.y=.386*Math.sin(t*4.528);
    arms.forEach((a,j)=>a.rotation.x=-.719*reach+.311*(1-reach)*Math.sin(t*5.058+j*2.961));
  }
  return {root,swim};
}
