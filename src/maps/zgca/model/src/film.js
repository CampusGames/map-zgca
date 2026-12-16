// Color operations work in linear light. Use a softer highlight rolloff for
// the exterior pass than the ray-traced plates already rendered through AgX.
export const film=`
vec3 photoGrade(vec3 rgb,vec2 coord,float amount){
 rgb=max(vec3(0.),rgb);
 float y=dot(rgb,vec3(.2126,.7152,.0722));
 float saturation=mix(.885,.765,amount);
 saturation+=.07*smoothstep(.18,.61,y);
 rgb=mix(vec3(y),rgb,saturation);
 vec3 curve=vec3(1.014,1.004,.988);
 rgb*=mix(vec3(.988,1.,1.016),curve,smoothstep(.05,.44,y));
 rgb=pow(rgb,vec3(1.025+.085*amount))*mix(1.03,1.12,amount);
 vec3 excess=max(vec3(0.),rgb-.64);
 rgb=min(rgb,vec3(.64))+.39*(1.-exp(-excess/.39));
 rgb+=vec3(.0016,.002,.0026);
 vec2 v=coord-.5;
 rgb*=1.025-.27*dot(v,v);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 return max(vec3(0.),rgb+grain*(.0017+.010*sqrt(y)));
}`
