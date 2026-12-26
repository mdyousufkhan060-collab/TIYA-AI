import onnx,sys
from onnx import helper as H,TensorProto as TP
a,b,out=sys.argv[1:]; nd=[];ini=[]
for k,p in (('A_',a),('B_',b)):
    g=onnx.load(p).graph
    for n in g.node: n.input[:]=[i if i=='x' else k+i for i in n.input]; n.output[:]=[k+i for i in n.output]; n.name=k+str(len(nd)); nd.append(n)
    for t in g.initializer: t.name=k+t.name; ini.append(t)
import numpy as np; ini.append(onnx.numpy_helper.from_array(np.array(.5,np.float32),'hf'))
nd+=[H.make_node('Add',['A_y','B_y'],['sm']),H.make_node('Mul',['sm','hf'],['y'])]
m=H.make_model(H.make_graph(nd,'rose_v2',[H.make_tensor_value_info('x',TP.FLOAT,[1,16,96])],[H.make_tensor_value_info('y',TP.FLOAT,[1,1])],ini),opset_imports=[H.make_opsetid('',13)]); m.ir_version=8; onnx.checker.check_model(m); onnx.save(m,out)
