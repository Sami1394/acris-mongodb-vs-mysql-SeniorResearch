# Creates Figure 1 (storage by tier) and Figure 2 (mean time vs rows) from the validated benchmark results.
# Run from the repository root:  python python/make_figures.py
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','figures')+os.sep
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt, numpy as np
blue='#2A5C8F'; orange='#E07B39'; red='#C0392B'
labels=['1%\n(10,415)','10%\n(104,159)','50%\n(520,798)','Full\n(1,041,596)']
my=[3.8,22.6,104.8,168.8]; mo=[1.28,11.03,55.04,106.50]
fig,ax=plt.subplots(figsize=(7.2,3.7),dpi=200); x=np.arange(4); w=0.36
b1=ax.bar(x-w/2,my,w,color=blue,label='MySQL (data + indexes)'); b2=ax.bar(x+w/2,mo,w,color=orange,label='MongoDB (compressed storage + indexes)')
for b,v in list(zip(b1,my))+list(zip(b2,mo)): ax.text(b.get_x()+w/2,v+3,f'{v:g}',ha='center',fontsize=8,fontweight='bold')
ax.axhline(128,color=red,ls='--',lw=1.6,label='MySQL InnoDB buffer pool (128 MB)')
ax.set_xticks(x); ax.set_xticklabels(labels,fontsize=8); ax.set_ylabel('Total storage (MB)'); ax.set_ylim(0,200)
ax.set_xlabel('Dataset tier (rows)'); ax.yaxis.grid(True,ls=':',alpha=.5); ax.set_axisbelow(True); ax.legend(frameon=False,loc='upper left',fontsize=8)
plt.tight_layout(); plt.savefig(OUT+'fig1_storage_by_tier.png'); plt.close()
rows=[10415,104159,520798,1041596]
d={'Query 1':([2.3,46.2,191.5,421.1],[5.0,26.8,121.8,254.5]),'Query 2':([2.7,31.9,246.3,414.0],[5.0,41.8,203.5,420.5]),'Query 3':([4.6,66.6,515.7,711.8],[7.0,70.5,348.5,713.8])}
fig,axs=plt.subplots(1,3,figsize=(8,3.0),dpi=200,sharey=True)
for a,(k,(m,g)) in zip(axs,d.items()):
    a.plot(rows,m,'o-',color=blue,label='MySQL'); a.plot(rows,g,'s-',color=orange,label='MongoDB')
    a.set_xscale('log'); a.set_yscale('log'); a.set_title(k,fontsize=9); a.set_xlabel('Rows in tier',fontsize=8); a.tick_params(labelsize=7); a.grid(True,which='both',ls=':',alpha=.4)
axs[0].set_ylabel('Mean time (ms, log scale)',fontsize=8); axs[0].legend(frameon=False,fontsize=8)
plt.tight_layout(); plt.savefig(OUT+'fig2_time_vs_rows.png'); plt.close()
